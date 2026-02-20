import type { NextApiRequest, NextApiResponse } from 'next';
import { z } from 'zod';

export type ApiHandler = (req: NextApiRequest, res: NextApiResponse) => Promise<void | any>;

export interface ApiErrorResponse {
  error: string;
  details?: any;
  code?: string;
}

export function withErrorHandler(handler: ApiHandler) {
  return async (req: NextApiRequest, res: NextApiResponse<ApiErrorResponse>) => {
    try {
      await handler(req, res);
    } catch (error: any) {
      console.error(`API Error [${req.method} ${req.url}]:`, error);

      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: 'Validation failed',
          details: error.errors,
          code: 'VALIDATION_ERROR'
        });
      }

      const message = error instanceof Error ? error.message : 'Internal server error';
      // Hide internal errors in production, but defined errors are fine
      const isProduction = process.env.NODE_ENV === 'production';

      // If the error object has a 'statusCode', use it (custom errors)
      const statusCode = error.statusCode || 500;

      return res.status(statusCode).json({
        error: isProduction && statusCode === 500 ? 'Internal server error' : message,
        code: error.code || 'INTERNAL_ERROR'
      });
    }
  };
}
