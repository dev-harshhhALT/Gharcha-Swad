import { NextApiRequest, NextApiResponse } from 'next';
import { destroySession } from '@/lib/auth';

/**
 * POST /api/auth/logout
 * Clear session cookies
 */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  destroySession(res);

  return res.status(200).json({ success: true, message: 'Logged out successfully' });
}
