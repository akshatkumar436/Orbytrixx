import React, { useEffect, useState } from 'react';

/**
 * Shows how fast this site's main content appeared on the visitor's own
 * device, measured by the browser (Largest Contentful Paint). Nothing is estimated or
 * invented; if the browser does not report it, nothing is shown.
 */
const LiveLoadTime: React.FC = () => {
  const [seconds, setSeconds] = useState<number | null>(null);

  useEffect(() => {
    // Largest Contentful Paint: when the main content appeared for this visitor.
    // Browsers without it (or a local/dev load under 0.2 s) show nothing.
    if (typeof PerformanceObserver === 'undefined' || !PerformanceObserver.supportedEntryTypes?.includes('largest-contentful-paint')) return;
    let latest = 0;
    const po = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) latest = Math.max(latest, e.startTime);
    });
    po.observe({ type: 'largest-contentful-paint', buffered: true });
    const t = window.setTimeout(() => {
      po.disconnect();
      if (latest >= 200) setSeconds(latest / 1000);
    }, 1500);
    return () => {
      window.clearTimeout(t);
      po.disconnect();
    };
  }, []);

  // The space is always reserved, so the badge appearing never moves the page
  return (
    <div className="mt-4 h-7" aria-live="polite">
      {seconds !== null && (
    <p className="inline-flex items-center gap-2 rounded-md border border-brand-line px-2.5 py-1 text-[0.8125rem] text-brand-secondary">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
      This site appeared in {seconds.toLocaleString('en-IN', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} s on your device
    </p>
      )}
    </div>
  );
};

export default LiveLoadTime;
