/* oxlint-disable react/only-export-components -- build-only entry (scripts/prerender.mjs), never hot-reloaded */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';

export { PAGES, SITE_URL, canonicalUrl, WEB_APPLICATION_JSON_LD } from './seo';

/**
 * Render a route to HTML at build time (used by scripts/prerender.mjs only).
 */
export function render(url: string): string {
    return renderToString(
        <StrictMode>
            <StaticRouter location={url}>
                <App />
            </StaticRouter>
        </StrictMode>,
    );
}
