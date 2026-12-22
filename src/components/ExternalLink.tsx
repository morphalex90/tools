import { type ReactNode } from 'react';
import { isHttpUrl } from '../lib/axios';

/**
 * Link that opens in a new tab and says so to assistive technology (WCAG 3.2.5).
 * Non-http(s) URLs (e.g. javascript:) are rendered as plain text, never as links.
 */
export default function ExternalLink({ href, children, nofollow = false }: { href: string, children?: ReactNode, nofollow?: boolean }) {
    if (!isHttpUrl(href)) {
        return <>{children ?? href}</>;
    }

    return (
        <a href={href} target="_blank" rel={'noopener noreferrer' + (nofollow ? ' nofollow' : '')}>
            {children ?? href}
            <span className="visually-hidden"> (opens in a new tab)</span>
        </a>
    );
}
