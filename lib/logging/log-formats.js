export const LogFormats = {
  JSON: 'json',
  SIMPLE: 'simple',
  DETAILED: 'detailed'
};

export const createLogFormat = (formatType) => {
  switch (formatType) {
    case LogFormats.JSON:
      return {
        transform: (logEntry) => JSON.stringify(logEntry)
      };
    case LogFormats.DETAILED:
      return {
        transform: (logEntry) => {
          const { timestamp, level, message, service, correlationId, ...rest } = logEntry;
          const base = `${timestamp} [${correlationId}] ${service} ${level.toUpperCase()}: ${message}`;
          const extra = Object.keys(rest).length > 0 ? ` | ${JSON.stringify(rest)}` : '';
          return base + extra;
        }
      };
    default:
      return {
        transform: (logEntry) => `${logEntry.timestamp} ${logEntry.level}: ${logEntry.message}`
      };
  }
};