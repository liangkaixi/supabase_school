// Lightweight browser-safe logger with ID masking

const maskId = (id) => {
  if (!id || typeof id !== 'string') return '***';
  const s = id.trim();
  if (s.length <= 8) return '***';
  return `${s.slice(0, 3)}***********${s.slice(-4)}`;
};

function sanitizeMessage(message) {
  if (typeof message !== 'string') return message;
  return message.replace(/\d{17}[\dxX]/g, (m) => maskId(m));
}

function print(level, message, meta) {
  const ts = new Date().toISOString();
  const msg = sanitizeMessage(message);
  const payload = meta ? [msg, meta] : [msg];
  // eslint-disable-next-line no-console
  (console[level] || console.log)(`[${ts}] [${level}]`, ...payload);
}

export const logger = {
  info: (message, meta) => print('info', message, meta),
  warn: (message, meta) => print('warn', message, meta),
  error: (message, meta) => print('error', message, meta),
};
