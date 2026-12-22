import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../lib/axios';
import ExternalLink from './ExternalLink';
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
                {rating !== null && (
                    <p className="footer__feedbacks" itemProp="aggregateRating" itemScope itemType="https://schema.org/AggregateRating">
                        <meta itemProp="bestRating" content="5" />
                        Rated <span itemProp="ratingValue">{rating.average}</span> out of 5 by <span itemProp="reviewCount">{rating.count}</span> {rating.count === 1 ? 'person' : 'people'}
                    </p>
                )}
            </div>
        </footer>
    );
}
