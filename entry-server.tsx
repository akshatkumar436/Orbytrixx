// Build-time only: renders a route to HTML so every page ships real content
// that search engines and AI crawlers can read without running JavaScript.
// Used by scripts/prerender.mjs; never loaded in the browser.
import React from 'react';
import { PassThrough } from 'node:stream';
import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppContent, preloadRoute } from './App';

export { services } from './components/services';
export { faqs } from './components/faqs';

export async function render(url: string): Promise<string> {
  // Load the page's code first so nothing suspends, and never split the page
  // into streamed chunks: the HTML must be complete, in place, with no inline
  // scripts (the CSP blocks them and crawlers should see visible content).
  await preloadRoute(url);
  const { prelude } = await prerenderToNodeStream(
    <MotionConfig reducedMotion="user">
      <StaticRouter location={url}>
        <AppContent />
      </StaticRouter>
    </MotionConfig>,
    { progressiveChunkSize: Number.POSITIVE_INFINITY }
  );
  const chunks: Buffer[] = [];
  const sink = prelude.pipe(new PassThrough());
  for await (const chunk of sink) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks).toString('utf8');
}
