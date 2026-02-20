// path: /src/pages/_document.tsx
import { Html, Head, Main, NextScript } from 'next/document';

/**
 * Custom Document for Next.js
 * Adds Marathi font support
 */

export default function Document() {
  return (
    <Html lang="mr">
      <Head>
        {/* PWA Manifest */}
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#ea580c" />
        <link rel="apple-touch-icon" href="/placeholder.svg" />

        {/* Marathi Font - Noto Sans Devanagari */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html >
  );
}
