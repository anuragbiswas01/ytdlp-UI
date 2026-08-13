import { EventEmitter } from 'events';

export const logEmitter = new EventEmitter();

// Ring buffer storing last 150 log messages in memory
const MAX_LOGS = 150;
const logHistory = [];

export function logMessage(level, message, source = 'SYSTEM') {
  const logEntry = {
    id: Date.now() + Math.random().toString(36).substr(2, 4),
    timestamp: new Date().toLocaleTimeString(),
    level: level.toUpperCase(), // 'INFO', 'WARN', 'ERROR', 'YTDLP'
    source,
    message: typeof message === 'object' ? JSON.stringify(message) : String(message)
  };

  logHistory.push(logEntry);
  if (logHistory.length > MAX_LOGS) {
    logHistory.shift();
  }

  logEmitter.emit('log', logEntry);
  return logEntry;
}

export function getLogHistory() {
  return logHistory;
}

// Hook into node console.log and console.error
const originalLog = console.log;
const originalError = console.error;

console.log = (...args) => {
  originalLog.apply(console, args);
  logMessage('INFO', args.join(' '), 'SERVER');
};

console.error = (...args) => {
  originalError.apply(console, args);
  logMessage('ERROR', args.join(' '), 'SERVER');
};
