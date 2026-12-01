import React from 'react';
import ReactDOM from 'react-dom/client';
import App, { preloadRoute } from './App';
import '@fontsource-variable/sora';
import './index.css';

// Old links used hash routing (e.g. /#/contact). Convert them to clean URLs
// before React Router starts so shared/bookmarked links keep working.
if (window.location.hash.startsWith('#/')) {
  const target = window.location.hash.slice(1);
  window.history.replaceState(null, '', target);
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Could not find root element to mount to');
}

// Each page's HTML is pre-rendered at build time (for search engines and AI
// crawlers). Load the current page's code first so React redraws the same
// content straight away, never a blank loading state.
preloadRoute(window.location.pathname).then(() => {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
