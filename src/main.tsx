import { createRoot } from 'react-dom/client';
import { PostHogProvider } from 'posthog-js/react';
import App from './App.tsx';
import './index.css';
import { POSTHOG_KEY, posthogOptions } from './lib/posthog';

// Global error handler for resource load failures (like blocked analytics scripts)
window.addEventListener('error', (event) => {
  // Check if this is a script load error (not a JS runtime error)
  if (event.target && (event.target as HTMLElement).tagName === 'SCRIPT') {
    const src = (event.target as HTMLScriptElement).src || '';
    if (src.includes('googletagmanager') || src.includes('gtag') || src.includes('posthog') || src.includes('i.posthog')) {
      event.preventDefault();
      event.stopPropagation();
      console.warn('Analytics script blocked or failed to load');
      return;
    }
  }
}, true);

// Global handler for unhandled promise rejections (e.g., from analytics)
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  // Suppress analytics-related errors
  if (reason && typeof reason === 'object') {
    const message = reason.message || String(reason);
    if (message.includes('posthog') || message.includes('gtag') || message.includes('analytics')) {
      event.preventDefault();
      console.warn('Analytics promise rejected:', message);
      return;
    }
  }
});

createRoot(document.getElementById('root')!).render(
  <PostHogProvider apiKey={POSTHOG_KEY} options={posthogOptions}>
    <App />
  </PostHogProvider>
);
