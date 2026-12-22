// Single source of truth for page titles, descriptions and canonical addresses.
// Used by the build-time prerender (scripts/prerender.mjs) and by Layout on the client.

export const SITE_URL = 'https://tools.morpheus90.com';
export const SITE_NAME = 'Tools by Piero Nanni';

export interface PageSeo {
    path: string | null,
    title: string,
    description: string,
    noindex?: boolean,
}

export const PAGES = {
    home: {
        path: '/',
        title: `Free SEO Checker for Any Web Page | ${SITE_NAME}`,
        description: 'Check any web page for SEO problems for free: title, meta tags, headings, broken links, images, robots.txt, sitemap, structured data and page speed.',
    },
    about: {
        path: '/about',
        title: `About This Free SEO Checker | ${SITE_NAME}`,
        description: 'What this free SEO checker does, which problems it finds on a web page and how to use the results to improve your site in search engines.',
    },
    privacy: {
        path: '/privacy',
        title: `Privacy Policy | ${SITE_NAME}`,
        description: 'Which information this SEO checker saves when you scan a page or rate the tool, why, for how long, and your rights.',
    },
    notFound: {
        path: null,
        title: `Page Not Found | ${SITE_NAME}`,
        description: 'This page does not exist.',
        noindex: true,
    },
} satisfies Record<string, PageSeo>;

export function canonicalUrl(path: string): string {
    return SITE_URL + (path === '/' ? '/' : path);
}

/**
 * Structured data for the home page: describes the tool to search engines.
 * The live rating is added on the client by the footer (same @id).
 */
export const WEB_APPLICATION_ID = `${SITE_URL}/#app`;

export const WEB_APPLICATION_JSON_LD = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': WEB_APPLICATION_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    description: PAGES.home.description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
    author: { '@type': 'Person', name: 'Piero Nanni', url: 'https://www.pieronanni.me' },
};
