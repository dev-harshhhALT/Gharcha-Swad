// path: /src/middleware/sanitize.ts
/**
 * Input Sanitization Middleware
 * Prevents XSS attacks by stripping dangerous characters from user input
 */

/**
 * Strip HTML tags and dangerous characters from a string
 */
function sanitizeString(input: string): string {
  return input
    // Remove HTML tags
    .replace(/<[^>]*>/g, '')
    // Remove script-related attributes
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    // Remove javascript: protocol
    .replace(/javascript\s*:/gi, '')
    // Remove data: protocol (can embed scripts)
    .replace(/data\s*:\s*text\/html/gi, '')
    // Trim whitespace
    .trim();
}

/**
 * Recursively sanitize all string values in an object
 */
export function sanitizeObject(obj: any): any {
  if (typeof obj === 'string') {
    return sanitizeString(obj);
  }

  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject);
  }

  if (obj && typeof obj === 'object') {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[key] = sanitizeObject(value);
    }
    return sanitized;
  }

  return obj;
}

/**
 * Middleware: Sanitize request body
 * Call before Zod validation to clean all string inputs
 */
export function withSanitization(handler: Function) {
  return async (req: any, res: any) => {
    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeObject(req.body);
    }

    // Also sanitize query params
    if (req.query && typeof req.query === 'object') {
      req.query = sanitizeObject(req.query);
    }

    return handler(req, res);
  };
}
