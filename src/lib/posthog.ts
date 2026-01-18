// PostHog configuration
export const POSTHOG_KEY = 'phc_wOpwAhodveBkWU8mimTubdm14S3sJ4D0aYr6fc9nus';
export const POSTHOG_HOST = 'https://us.i.posthog.com';

export const posthogOptions = {
  api_host: POSTHOG_HOST,
  capture_pageview: true,
  capture_pageleave: true,
} as const;
