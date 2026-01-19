import { createRoot } from 'react-dom/client';
import { PostHogProvider } from 'posthog-js/react';
import App from './App.tsx';
import './index.css';
import { POSTHOG_KEY, posthogOptions } from './lib/posthog';

// Early global error handler to catch all errors before they propagate
window.addEventListener('error', (event) => {
  // Check if this is a script/resource load error
  const target = event.target as HTMLElement | null;
  if (target && (target.tagName === 'SCRIPT' || target.tagName === 'LINK' || target.tagName === 'IMG')) {
    const src = (target as HTMLScriptElement).src || (target as HTMLLinkElement).href || '';
    // Suppress all analytics and tracking script errors
    if (src.includes('googletagmanager') || src.includes('gtag') || 
        src.includes('posthog') || src.includes('analytics') ||
        src.includes('tracking') || src.includes('beacon')) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      return false;
    }
  }
  
  // Also suppress generic ErrorEvent from analytics
  if (event.message && typeof event.message === 'string') {
    const msg = event.message.toLowerCase();
    if (msg.includes('posthog') || msg.includes('gtag') || msg.includes('analytics')) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      return false;
    }
  }
}, true);

// Global handler for unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason;
  if (reason && typeof reason === 'object') {
    const message = String(reason.message || reason);
    const lowerMsg = message.toLowerCase();
    if (lowerMsg.includes('posthog') || lowerMsg.includes('gtag') || 
        lowerMsg.includes('analytics') || lowerMsg.includes('tracking')) {
      event.preventDefault();
      return;
    }
  }
});

createRoot(document.getElementById('root')!).render(
  <PostHogProvider apiKey={POSTHOG_KEY} options={posthogOptions}>
    <App />
  </PostHogProvider>
);
