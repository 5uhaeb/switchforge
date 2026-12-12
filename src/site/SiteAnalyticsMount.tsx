'use client';

import { useEffect } from 'react';
import { useChromeCode } from './lazy-chrome';

const loadAnalytics = () =>
  import('./SiteAnalytics').then((module) => ({ default: module.SiteAnalytics }));

/** Load optional counting after hydration, not in the initial page bundle. */
export function SiteAnalyticsMount() {
  const { Component, request } = useChromeCode(loadAnalytics);
  useEffect(() => request(), [request]);
  return Component ? <Component /> : null;
}
