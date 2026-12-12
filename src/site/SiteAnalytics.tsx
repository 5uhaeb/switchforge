'use client';

import { useEffect } from 'react';
import { useChromeCode } from './lazy-chrome';

const loadAnalytics = () => import('./SiteAnalyticsClient');

/** Load optional counting after hydration, not in the initial page bundle. */
export function SiteAnalytics() {
  const { Component, request } = useChromeCode(loadAnalytics);
  useEffect(() => request(), [request]);
  return Component ? <Component /> : null;
}
