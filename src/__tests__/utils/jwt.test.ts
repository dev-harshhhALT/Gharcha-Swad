import { signAccessToken, verifyToken, isTokenExpired } from '@/lib/jwt';
import jwt from 'jsonwebtoken';

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(() => 'mock-token'),
  verify: jest.fn(),
  decode: jest.fn(),
}));

describe('JWT Utils', () => {
  const mockPayload = { userId: '123', role: 'user' as const };

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('signAccessToken', () => {
    it('should sign a token with correct payload', () => {
      const token = signAccessToken(mockPayload);
      expect(jwt.sign).toHaveBeenCalledWith(
        expect.objectContaining(mockPayload),
        expect.any(String),
        expect.objectContaining({
          issuer: 'gharcha-swad',
          audience: 'gharcha-swad-app',
        })
      );
      expect(token).toBe('mock-token');
    });
  });

  describe('verifyToken', () => {
    it('should return payload if token is valid', () => {
      (jwt.verify as jest.Mock).mockReturnValue(mockPayload);
      const result = verifyToken('valid-token');
      expect(result).toEqual(mockPayload);
    });

    it('should return null if token is invalid', () => {
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('Invalid token');
      });
      const result = verifyToken('invalid-token');
      expect(result).toBeNull();
    });
  });
});
