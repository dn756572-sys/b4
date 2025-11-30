import { AsyncLocalStorage } from 'async_hooks';

const asyncLocalStorage = new AsyncLocalStorage();

export class CorrelationIdManager {
  static runWithId(correlationId, callback) {
    const store = { correlationId };
    return asyncLocalStorage.run(store, callback);
  }

  static getCurrentId() {
    const store = asyncLocalStorage.getStore();
    return store?.correlationId || null;
  }

  static middleware(req, res, next) {
    const correlationId = req.headers['x-correlation-id'] || generateCorrelationId();
    
    // Set correlation ID in response headers
    res.setHeader('x-correlation-id', correlationId);
    
    CorrelationIdManager.runWithId(correlationId, () => {
      next();
    });
  }
}

// Re-export from logger for convenience
export { generateCorrelationId } from './logger.js';