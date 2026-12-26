import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { buildJsonLd, canonicalFor, DEFAULT_OG_IMAGE, NOT_FOUND, resolveRouteMeta } from '../../seo/routeMeta';
import type { RouteMeta } from '../../seo/routeMeta';
import { trackEvent } from '../../services/analytics';

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function setJsonLd(data: object) {
  // Remove any extra application/ld+json blocks so there is strictly one block per page
  const allScripts = document.head.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]');
  allScripts.forEach((s, idx) => {
    if (idx > 0) s.remove();
  });
  let el = allScripts[0] || document.head.querySelector<HTMLScriptElement>('script#schema-org-jsonld');
  if (!el) {
    el = document.createElement('script');
    el.id = 'schema-org-jsonld';
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  } else {
    el.id = 'schema-org-jsonld';
  }
  el.textContent = JSON.stringify(data);
}

export const Seo = ({ notFound = false }: { notFound?: boolean }) => {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta: RouteMeta = notFound ? NOT_FOUND : resolveRouteMeta(pathname);
    const canonicalUrl = canonicalFor(pathname);
    const ogImage = meta.image || DEFAULT_OG_IMAGE;
    const ogType = meta.ogType || 'website';

    document.documentElement.lang = 'en-IN';
    document.title = meta.title;
    setMeta('meta[name="description"]', 'name', 'description', meta.description);
    setMeta('meta[property="og:site_name"]', 'property', 'og:site_name', 'MyTravelExpert');
    setMeta('meta[property="og:locale"]', 'property', 'og:locale', 'en_IN');
    setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
    setMeta('meta[property="og:type"]', 'property', 'og:type', ogType);
    setMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);
    setMeta('meta[property="og:image:width"]', 'property', 'og:image:width', String(meta.imageWidth || 1376));
    setMeta('meta[property="og:image:height"]', 'property', 'og:image:height', String(meta.imageHeight || 768));
    setMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', meta.imageAlt);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);
    setMeta('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', meta.imageAlt);
    setMeta('meta[name="robots"]', 'name', 'robots', meta.noindex ? 'noindex,nofollow' : 'index,follow');

    if (!meta.noindex) {
      setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
      setCanonical(canonicalUrl);
      setJsonLd(buildJsonLd(meta, pathname));
    } else {
      document.head.querySelector('meta[property="og:url"]')?.remove();
      document.head.querySelector('link[rel="canonical"]')?.remove();
      document.head.querySelectorAll('script[type="application/ld+json"]').forEach((s) => s.remove());
    }

    if (!notFound) {
      trackEvent('page_view', { path: pathname });
    }
  }, [pathname, notFound]);

  return null;
};
