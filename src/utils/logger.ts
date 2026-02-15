/**
 * Winston-based logging utility
 */

import winston from 'winston';
import path from 'path';
import { mkdirSync } from 'fs';
import { homedir } from 'os';

// Log levels: error, warn, info, debug
const logLevel = process.env.LOG_LEVEL || 'info';

// Use user home directory for logs (works in both dev and compiled mode)
// ~/.ai-assistant/logs or ./logs if HOME not available
let logsDir: string;
try {
  logsDir = path.join(homedir(), '.ai-assistant', 'logs');
} catch {
  logsDir = path.join(process.cwd(), 'logs');
}

// Create logs directory if it doesn't exist
function _createLogDirIfNotExist() {
  try {
    mkdirSync(logsDir, { recursive: true });
  } catch (error: any) {
    // Ignore if directory already exists or if we can't create it
    if (error.code !== 'EEXIST') {
      console.warn(`Warning: Could not create logs directory at ${logsDir}:`, error.message);
    }
  }
}

_createLogDirIfNotExist();

// Transports array - always include console
const transports: winston.transport[] = [
  // Console output with colors
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.printf(({ timestamp, level, message, service, ...meta }) => {
        let metaStr = '';
        if (Object.keys(meta).length > 0) {
          metaStr = '\n' + JSON.stringify(meta, null, 2);
        }
        return `${timestamp} [${service}] ${level}: ${message}${metaStr}`;
      })
    ),
  }),
];

// Try to add file transports, but don't fail if we can't write to disk
try {
  transports.push(
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
    }),
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
    })
  );
} catch (error) {
  console.warn('Warning: Could not create file transports, logging to console only');
}

const logger = winston.createLogger({
  level: logLevel,
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'ai-assistant' },
  transports,
});

// If we're not in production, log to the console with colors
if (process.env.NODE_ENV !== 'production') {
  logger.debug('Logger initialized in development mode');
}

export default logger;
