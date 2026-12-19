const { spawn } = require('child_process');
const { YTDLP_BIN, YTDLP_TIMEOUT_MS } = require('../config');

function splitCommand(commandString) {
  const matches = String(commandString || 'yt-dlp').match(/(?:[^\s"]+|"[^"]*")+/g) || ['yt-dlp'];
  return matches.map((part) => part.replace(/^"|"$/g, ''));
}

function runYtDlp(args = [], options = {}) {
  const [command, ...baseArgs] = splitCommand(YTDLP_BIN);
  const finalArgs = [...baseArgs, ...args];

  return new Promise((resolve, reject) => {
    const child = spawn(command, finalArgs, {
      windowsHide: true,
      shell: false,
      ...options,
    });

    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGTERM');
    }, YTDLP_TIMEOUT_MS);

    child.stdout?.on('data', (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr?.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.on('error', (error) => {
      clearTimeout(timer);
      reject(
        new Error(
          `yt-dlp is not available to the backend. Install yt-dlp and set YTDLP_BIN in backend/.env. Details: ${error.message}`
        )
      );
    });

    child.on('close', (code) => {
      clearTimeout(timer);

      if (timedOut) {
        return reject(new Error(`yt-dlp timed out after ${YTDLP_TIMEOUT_MS}ms.`));
      }

      if (code !== 0) {
        return reject(new Error(stderr || stdout || `yt-dlp exited with code ${code}`));
      }

      return resolve({ stdout, stderr });
    });
  });
}

async function checkYtDlp() {
  try {
    const { stdout } = await runYtDlp(['--version']);
    return {
      ok: true,
      bin: YTDLP_BIN,
      version: stdout.trim(),
    };
  } catch (error) {
    return {
      ok: false,
      bin: YTDLP_BIN,
      error: String(error.message || error),
    };
  }
}

async function getVideoInfo(url) {
  const { stdout } = await runYtDlp([
    '--dump-single-json',
    '--no-warnings',
    '--no-playlist',
    '--skip-download',
    '--prefer-free-formats',
    url,
  ]);

  try {
    return JSON.parse(stdout);
  } catch (error) {
    throw new Error(`yt-dlp returned invalid JSON. ${error.message}`);
  }
}

function pushFlag(args, condition, flag, value) {
  if (!condition) return;
  args.push(flag);
  if (value !== undefined && value !== null && value !== '') {
    args.push(String(value));
  }
}

function buildDownloadArgs(options = {}) {
  const args = [];

  pushFlag(args, options.output, '-o', options.output);
  pushFlag(args, options.noWarnings, '--no-warnings');
  pushFlag(args, options.noPlaylist, '--no-playlist');
  pushFlag(args, options.windowsFilenames, '--windows-filenames');
  pushFlag(args, options.format, '-f', options.format);
  pushFlag(args, options.mergeOutputFormat, '--merge-output-format', options.mergeOutputFormat);

  if (options.extractAudio) {
    args.push('-x');
    pushFlag(args, options.audioFormat, '--audio-format', options.audioFormat);
    pushFlag(args, options.audioQuality, '--audio-quality', options.audioQuality);
  }

  return args;
}

async function downloadWithYtDlp(url, options = {}) {
  const args = buildDownloadArgs(options);
  args.push(url);
  return runYtDlp(args);
}

module.exports = {
  checkYtDlp,
  getVideoInfo,
  downloadWithYtDlp,
};
