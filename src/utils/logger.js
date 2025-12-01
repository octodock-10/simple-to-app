import { env } from 'process';

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Determine current log level (default to 'info' in production, 'debug' otherwise)
const LOG_LEVEL = env.LOG_LEVEL || (env.NODE_ENV === 'production' ? 'info' : 'debug');
const currentLevel = levels[LOG_LEVEL] ?? levels.info;

// ANSI color codes for pretty output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  underscore: '\x1b[4m',
  blink: '\x1b[5m',
  reverse: '\x1b[7m',
  hidden: '\x1b[8m',
  fg: {
    black: '\x1b[30m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
  },
  bg: {
    black: '\x1b[40m',
    red: '\x1b[41m',
    green: '\x1b[42m',
    yellow: '\x1b[43m',
    blue: '\x1b[44m',
    magenta: '\x1b[45m',
    cyan: '\x1b[46m',
    white: '\x1b[47m',
  },
};

function formatMessage(level, msg, meta) {
  const timestamp = new Date().toISOString();
  const levelStr = level.toUpperCase();
  const color = {
    error: colors.fg.red,
    warn: colors.fg.yellow,
    info: colors.fg.green,
    http: colors.fg.cyan,
    debug: colors.fg.magenta,
  }[level] || colors.fg.white;

  const metaString = meta && typeof meta === 'object' ? JSON.stringify(meta) : '';
  return `${colors.dim}${timestamp}${colors.reset} ${color}${levelStr}${colors.reset} ${msg} ${metaString}`;
}

function log(level, msg, meta) {
  if (levels[level] > currentLevel) return;
  const formatted = formatMessage(level, msg, meta);
  switch (level) {
    case 'error':
      console.error(formatted);
      break;
    case 'warn':
      console.warn(formatted);
      break;
    case 'info':
    case 'http':
      console.info(formatted);
      break;
    default:
      console.debug(formatted);
  }
}

const logger = {
  error: (msg, meta) => log('error', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  http: (msg, meta) => log('http', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),
};

export default logger;