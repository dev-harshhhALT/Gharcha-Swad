// path: /src/lib/userAuth.ts
/**
 * Client-Side User Authentication Helper Utilities
 * Manages user authentication state and tokens (separate from admin auth)
 */

const USER_TOKEN_KEY = 'userToken';
const USER_PHONE_KEY = 'userPhone';

export interface AuthUser {
  phone: string;
  token: string;
}

/**
 * Get authentication token from localStorage
 */
export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(USER_TOKEN_KEY);
}

/**
 * Get user phone from localStorage
 */
export function getUserPhone(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(USER_PHONE_KEY);
}

/**
 * Check if user is authenticated
 */
export function isUserAuthenticated(): boolean {
  return !!getAuthToken() && !!getUserPhone();
}

/**
 * Set authentication data
 */
export function setUserAuth(phone: string, token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_TOKEN_KEY, token);
  localStorage.setItem(USER_PHONE_KEY, phone);
}

/**
 * Clear authentication data (logout)
 */
export function clearUserAuth(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(USER_TOKEN_KEY);
  localStorage.removeItem(USER_PHONE_KEY);
}

/**
 * Get auth headers for API requests
 */
export function getUserAuthHeaders(): Record<string, string> {
  const token = getAuthToken();

  if (!token) {
    return {};
  }

  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

/**
 * Get current auth user
 */
export function getAuthUser(): AuthUser | null {
  const token = getAuthToken();
  const phone = getUserPhone();

  if (!token || !phone) {
    return null;
  }

  return { phone, token };
}
