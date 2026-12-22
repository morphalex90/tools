import { canonicalUrl, type PageSeo } from '../seo';

function setMeta(attribute: 'name' | 'property', key: string, content: string): void {
    let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);

    if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
    }

    element.content = content;
}

/**
 * Keep the <head> in sync after in-app navigation (the prerendered HTML is already
 * correct on first load). Search engines load each address fresh, so this is for
 * browsers, bookmarks and shared links.
 */
export function applyHead(seo: PageSeo): void {
    document.title = seo.title;
    setMeta('name', 'description', seo.description);
    setMeta('property', 'og:title', seo.title);
    setMeta('property', 'og:description', seo.description);
    setMeta('name', 'twitter:title', seo.title);
    setMeta('name', 'twitter:description', seo.description);

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (seo.path === null) {
        canonical?.remove();
        return;
    }

    if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
    }

    canonical.href = canonicalUrl(seo.path);
    setMeta('property', 'og:url', canonicalUrl(seo.path));
}
