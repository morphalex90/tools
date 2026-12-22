import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from '../lib/axios';
import ExternalLink from './ExternalLink';
import { WEB_APPLICATION_ID } from '../seo';
import '../sass/footer.scss'

interface AverageStar {
    average: string,
    count: number,
}

// Shared across pages: every page renders its own Layout/Footer, but the rating is fetched once per visit.
let averageStarRequest: Promise<AverageStar> | null = null;

function fetchAverageStar(): Promise<AverageStar> {
    averageStarRequest ??= axios.get<AverageStar>('/api/v1/tools/average_star')
        .then((response) => response.data)
        .catch((error: unknown) => {
            averageStarRequest = null; // allow a retry on the next page
            throw error;
        });

    return averageStarRequest;
}

export default function Footer() {
    const [rating, setRating] = useState<AverageStar | null>(null);
    const { pathname } = useLocation();

    useEffect(() => {
        let active = true;
        fetchAverageStar()
            .then((data) => { if (active) setRating(data); })
            .catch(() => { /* rating is optional */ });

        return () => { active = false; };
    }, []);

    return (
        <footer className="footer">
            <div className="footer__container">
                <p className="footer__copy">
                    Idea and code by <ExternalLink href="https://www.pieronanni.me">Piero Nanni</ExternalLink>
                    <span aria-hidden="true"> · </span>
                    <Link to="/privacy">Privacy policy</Link>
                </p>
                {rating !== null && rating.count > 0 && (
                    <p className="footer__feedbacks">
                        Rated {rating.average} out of 5 by {rating.count} {rating.count === 1 ? 'person' : 'people'}
                    </p>
                )}
                {/* Adds the live rating to the WebApplication described in the home page <head> (same @id). */}
                {pathname === '/' && rating !== null && rating.count > 0 && (
                    <script type="application/ld+json">
                        {JSON.stringify({
                            '@context': 'https://schema.org',
                            '@type': 'WebApplication',
                            '@id': WEB_APPLICATION_ID,
                            aggregateRating: {
                                '@type': 'AggregateRating',
                                ratingValue: rating.average,
                                ratingCount: rating.count,
                                bestRating: 5,
                                worstRating: 1,
                            },
                        })}
                    </script>
                )}
            </div>
        </footer>
    );
}
