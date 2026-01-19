// PostHog configuration
export const POSTHOG_KEY = 'phc_kG2WSL9C6IIyxO7aEg9Z2u4LKw1wJhujaH4CApHoIm6';
export const POSTHOG_HOST = 'https://us.i.posthog.com';

export const posthogOptions = {
  api_host: POSTHOG_HOST,
  capture_pageview: true,
  capture_pageleave: true,
  // Disable features that might cause errors in restricted environments
  disable_session_recording: true,
  disable_surveys: true,
  autocapture: false,
  // Prevent errors from bubbling up
  on_request_error: () => {
    console.warn('PostHog request failed');
  },
} as const;
