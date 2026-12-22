import { type ReactNode, useEffect, useRef } from 'react';
import Header from './Header';
import Footer from './Footer';
import { applyHead } from '../lib/head';
import { type PageSeo } from '../seo';
import '../sass/layout.scss'

// The first page load starts at the top of the document; later in-app navigations move
// focus to the main content so keyboard and screen reader users land on the new page.
let hasRenderedOnce = false;

export default function Layout({ page, seo, status, children, isLoading }: {
    page: string,
    seo: PageSeo,
    status?: string,
    children: ReactNode,
    isLoading?: boolean,
}) {
    const mainRef = useRef<HTMLElement>(null);

    // WCAG 2.4.2: every page has its own descriptive title; description and canonical follow it.
    useEffect(() => {
        applyHead(seo);
    }, [seo]);

    useEffect(() => {
        if (hasRenderedOnce) {
            mainRef.current?.focus();
        }
        hasRenderedOnce = true;
    }, []);

    return (
        <>
            <a href="#main-content" className="skip-link">Skip to main content</a>
            <Header />
            <main id="main-content" ref={mainRef} tabIndex={-1} className={'main' + (page ? ' main__' + page : '')}>
                <div className="main__container">
                    {children}
                </div>
            </main>
            <Footer />

            {/* Spinner is decorative; the live region below announces the same state. */}
            {isLoading === true && <div className="loading" aria-hidden="true"></div>}
            <div role="status" className="visually-hidden">{isLoading ? 'Loading…' : status}</div>
        </>
    );
}
