import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Global error handler for resource load failures (like blocked GA scripts)
window.addEventListener('error', (event) => {
  // Check if this is a script load error (not a JS runtime error)
  if (event.target && (event.target as HTMLElement).tagName === 'SCRIPT') {
    const src = (event.target as HTMLScriptElement).src;
    if (src.includes('googletagmanager') || src.includes('gtag')) {
      event.preventDefault();
      event.stopPropagation();
      console.warn('Analytics script blocked or failed to load');
      return;
    }
  }
}, true);

createRoot(document.getElementById('root')!).render(<App />);
