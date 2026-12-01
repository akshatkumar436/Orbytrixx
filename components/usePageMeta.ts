import { useEffect } from 'react';
import seo from '../seo/routes.json';

type Meta = { title: string; description: string };
const routes = seo.routes as Record<string, Meta>;

function setMeta(selector: string, attr: 'content' | 'href', value: string) {
  const el = document.head.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

/** Keeps <title>, description, canonical and social tags in sync with the current route. */
export function usePageMeta(pathname: string) {
  useEffect(() => {
    const known = routes[pathname];
    const meta = known ?? seo.notFound;
    const url = seo.siteUrl + pathname;

    document.title = meta.title;
    setMeta('meta[name="description"]', 'content', meta.description);
    setMeta('meta[property="og:title"]', 'content', meta.title);
    setMeta('meta[property="og:description"]', 'content', meta.description);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[name="twitter:title"]', 'content', meta.title);
    setMeta('meta[name="twitter:description"]', 'content', meta.description);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[name="robots"]', 'content', known ? 'index, follow' : 'noindex');
  }, [pathname]);
}
