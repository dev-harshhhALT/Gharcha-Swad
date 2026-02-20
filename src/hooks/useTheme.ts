// path: /src/hooks/useTheme.ts
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

/**
 * Theme Hook - Dark/Light Mode
 * Customer pages: persists via cookie (works across sessions without JS)
 * Admin pages: persists via localStorage
 */

export type Theme = 'light' | 'dark';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? match[2] : null;
}

function setCookie(name: string, value: string, days: number = 365) {
  if (typeof document === 'undefined') return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax`;
}

export function useTheme() {
  const router = useRouter();
  const isAdmin = router.pathname.startsWith('/admin');
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    // Load theme from appropriate storage
    let savedTheme: string | null = null;
    if (isAdmin) {
      savedTheme = localStorage.getItem('adminTheme');
    } else {
      savedTheme = getCookie('theme');
    }
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
    }
  }, [isAdmin]);

  useEffect(() => {
    const root = window.document.documentElement;

    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Save to appropriate storage
    if (isAdmin) {
      localStorage.setItem('adminTheme', theme);
    } else {
      setCookie('theme', theme);
    }
  }, [theme, isAdmin]);

  return { theme, setTheme };
}
