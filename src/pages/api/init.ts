// path: /src/pages/api/init.ts
import type { NextApiRequest, NextApiResponse } from 'next';
import { validateEnv } from '@/lib/validateEnv';

/**
 * Server Initialization Endpoint
 * Called automatically when server starts
 * Initializes storage directories
 */

let initialized = false;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (initialized) {
    return res.status(200).json({
      success: true,
      message: 'Server already initialized',
    });
  }

  try {
    console.log('Initializing server...');

    initialized = true;

    console.log('Server initialization complete');

    return res.status(200).json({
      success: true,
      message: 'Server initialized successfully',
    });
  } catch (error: any) {
    console.error('Server initialization error:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to initialize server',
      details: error.message,
    });
  }
}

// Auto-initialize on module load (server-side only)
if (typeof window === 'undefined' && !initialized) {
  try {
    validateEnv();
    initialized = true;
    console.log('Auto-initialized server on startup');
  } catch (error) {
    console.error('Auto-initialization failed:', error);
  }
}
