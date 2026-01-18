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
    
    script.onerror = () => {
      console.warn('Google Analytics failed to load');
    };

    document.head.appendChild(script);

    return () => {
      // Optional: remove script on unmount, but for GA usually we want it to persist
      // document.head.removeChild(script);
    };
  }, []);

  return null;
};
