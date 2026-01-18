import { useEffect } from 'react';

const GA_ID = 'G-615S14JE4S';

export const GoogleAnalytics = () => {
  useEffect(() => {
    // Check if script is already present
    if (document.querySelector(`script[src*="${GA_ID}"]`)) {
      return;
    }

    const script = document.createElement('script');
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    script.async = true;
    
    script.onerror = (event) => {
      // Prevent error from bubbling up to global handlers
      event.preventDefault?.();
      event.stopPropagation?.();
      console.warn('Google Analytics failed to load');
      return true; // Indicates error was handled
    };

    document.head.appendChild(script);

    return () => {
      // Optional: remove script on unmount, but for GA usually we want it to persist
      // document.head.removeChild(script);
    };
  }, []);

  return null;
};
