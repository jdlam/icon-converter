const COLORS = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

export function info(message) {
  console.log(`${COLORS.blue}info${COLORS.reset} ${message}`);
}

export function success(message) {
  console.log(`${COLORS.green}done${COLORS.reset} ${message}`);
}

export function warn(message) {
  console.log(`${COLORS.yellow}warn${COLORS.reset} ${message}`);
}

export function error(message) {
  console.error(`${COLORS.red}error${COLORS.reset} ${message}`);
}

export function progress(message) {
  process.stdout.write(`${COLORS.cyan}...${COLORS.reset} ${message}\r`);
}

export function clearProgress() {
  process.stdout.write('\x1b[2K\r');
}

export function step(current, total, message) {
  console.log(`${COLORS.dim}[${current}/${total}]${COLORS.reset} ${message}`);
}

export function header(message) {
  console.log(`\n${COLORS.bold}${message}${COLORS.reset}`);
}

export default {
  info,
  success,
  warn,
  error,
  progress,
  clearProgress,
  step,
  header,
};
