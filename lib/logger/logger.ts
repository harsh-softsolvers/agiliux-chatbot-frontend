import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import path from "path";

/**
 * Custom format for logs with timestamp, log level, message, metadata, and source file info
 */
const customFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.printf(({ timestamp, level, message, meta, filename, lineno, stack }) => {
    let logOutput = `${timestamp} | [${level.toUpperCase()}] | ${message}`;

    // Add metadata if present
    if (meta && Object.keys(meta).length > 0) {
      logOutput += ` | Meta: ${JSON.stringify(meta)}`;
    }

    // Add source file information if available
    if (filename) {
      logOutput += ` | Filename: ${filename}`;
      if (lineno) {
        logOutput += `:${lineno}`;
      }
    }

    // Add stack trace if present (for errors)
    if (stack) {
      logOutput += `\n${stack}`;
    }

    return logOutput;
  }),
);

/**
 * Get caller information (filename and line number)
 * This extracts the filename and line number from the call stack
 */
const getCallerInfo = () => {
  const stack = new Error().stack;
  if (!stack) return { filename: "unknown", lineno: 0 };

  const lines = stack.split("\n");
  // Skip the first few lines (Error, getCallerInfo, logger wrapper function)
  // We want the actual caller line (not logger.ts)
  for (let i = 3; i < lines.length; i++) {
    const line = lines[i];
    // Skip if it's from logger.ts itself
    if (line.includes("logger.ts")) {
      continue;
    }
    // Look for the file path - handle both formats: (path:line:col) and at path:line:col
    const match = line.match(/(?:at\s+.*?\s+)?\((.+):(\d+):\d+\)|at\s+(.+):(\d+):\d+/);
    if (match) {
      const fullPath = match[1] || match[3];
      // Extract relative path starting from 'src' folder
      const srcIndex = fullPath.indexOf("src");
      const filename =
        srcIndex !== -1
          ? fullPath.substring(srcIndex).replace(/\//g, "\\")
          : path.basename(fullPath);
      const lineno = parseInt(match[2] || match[4], 10);
      return { filename, lineno, fullPath };
    }
  }

  return { filename: "unknown", lineno: 0 };
};

/**
 * Create and configure the loggers for different log types
 */
const createLoggers = () => {
  const logsDirectory = path.join(process.cwd(), "logs");

  // App logger for internal logging (info, error, warn, debug)
  const appLogger = winston.createLogger({
    level: process.env.LOG_LEVEL || "info",
    format: customFormat,
    defaultMeta: { service: "agiliux-chatbot-backend", logType: "app" },
    transports: [
      new DailyRotateFile({
        dirname: logsDirectory,
        filename: "app_%DATE%.log",
        datePattern: "DD_MM_YYYY",
        maxSize: "20m",
        maxFiles: "14d",
        zippedArchive: false,
        format: customFormat,
      }),
    ],
  });

  // API logger for external API calls
  const apiLogger = winston.createLogger({
    level: process.env.LOG_LEVEL || "info",
    format: customFormat,
    defaultMeta: { service: "agiliux-chatbot-backend", logType: "api" },
    transports: [
      new DailyRotateFile({
        dirname: logsDirectory,
        filename: "api_%DATE%.log",
        datePattern: "DD_MM_YYYY",
        maxSize: "20m",
        maxFiles: "14d",
        zippedArchive: false,
        format: customFormat,
      }),
    ],
  });

  // IoT logger for incoming/outgoing traffic
  const iotLogger = winston.createLogger({
    level: process.env.LOG_LEVEL || "info",
    format: customFormat,
    defaultMeta: { service: "agiliux-chatbot-backend", logType: "iot" },
    transports: [
      new DailyRotateFile({
        dirname: logsDirectory,
        filename: "iot_%DATE%.log",
        datePattern: "DD_MM_YYYY",
        maxSize: "20m",
        maxFiles: "14d",
        zippedArchive: false,
        format: customFormat,
      }),
    ],
  });

  return { appLogger, apiLogger, iotLogger };
};

const { appLogger, apiLogger, iotLogger } = createLoggers();

/**
 * Enhanced logger wrapper with caller information
 */
export const log = {
  /**
   * Log informational messages (internal logging) - Logs to app_DD_MM_YYYY.log
   */
  info: (message: string, meta?: Record<string, any>) => {
    const callerInfo = getCallerInfo();
    appLogger.info(message, { meta, ...callerInfo });
  },

  /**
   * Log error messages - Logs to app_DD_MM_YYYY.log
   */
  error: (message: string, meta?: Record<string, any>, error?: Error) => {
    const callerInfo = getCallerInfo();
    const metadata: Record<string, any> = { meta, ...callerInfo };
    if (error) {
      metadata.stack = error.stack;
    }
    appLogger.error(message, metadata);
  },

  /**
   * Log warning messages - Logs to app_DD_MM_YYYY.log
   */
  warn: (message: string, meta?: Record<string, any>) => {
    const callerInfo = getCallerInfo();
    appLogger.warn(message, { meta, ...callerInfo });
  },

  /**
   * Log debug messages - Logs to app_DD_MM_YYYY.log
   */
  debug: (message: string, meta?: Record<string, any>) => {
    const callerInfo = getCallerInfo();
    appLogger.debug(message, { meta, ...callerInfo });
  },

  /**
   * Log external API calls - Logs to api_DD_MM_YYYY.log
   */
  apiCall: (
    method: string,
    url: string,
    statusCode?: number,
    duration?: number,
    meta?: Record<string, any>,
  ) => {
    const callerInfo = getCallerInfo();
    const apiMeta = {
      method,
      url,
      statusCode,
      duration: duration ? `${duration}ms` : undefined,
      ...meta,
    };
    apiLogger.info(`API Call: ${method} ${url}`, { meta: apiMeta, ...callerInfo });
  },

  /**
   * Log database operations - Logs to app_DD_MM_YYYY.log
   */
  database: (operation: string, collection: string, meta?: Record<string, any>) => {
    const callerInfo = getCallerInfo();
    const dbMeta = {
      operation,
      collection,
      ...meta,
    };
    appLogger.info(`Database: ${operation} on ${collection}`, { meta: dbMeta, ...callerInfo });
  },

  /**
   * Log incoming traffic/requests - Logs to iot_DD_MM_YYYY.log
   */
  incoming: (source: string, message: string, meta?: Record<string, any>) => {
    const callerInfo = getCallerInfo();
    const incomingMeta = {
      source,
      direction: "incoming",
      ...meta,
    };
    iotLogger.info(`Incoming: ${message}`, { meta: incomingMeta, ...callerInfo });
  },

  /**
   * Log outgoing traffic/responses - Logs to iot_DD_MM_YYYY.log
   */
  outgoing: (destination: string, message: string, meta?: Record<string, any>) => {
    const callerInfo = getCallerInfo();
    const outgoingMeta = {
      destination,
      direction: "outgoing",
      ...meta,
    };
    iotLogger.info(`Outgoing: ${message}`, { meta: outgoingMeta, ...callerInfo });
  },
};

export default appLogger;
