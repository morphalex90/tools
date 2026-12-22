import { useEffect, useState } from 'react';
import axios from '../lib/axios';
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

export default function Footer({ isLoading }: { isLoading: boolean }) {
    const [rating, setRating] = useState<AverageStar | null>(null);

    useEffect(() => {
        let active = true;
        fetchAverageStar()
            .then((data) => { if (active) setRating(data); })
            .catch(() => { /* rating is optional */ });

        return () => { active = false; };
    }, []);

    return (
        <>
            <footer className="footer">
                <div className="footer__container">
                    <div className="footer__copy">Idea &amp; code by <a href="https://www.pieronanni.me" target="_blank" rel="noopener">Piero Nanni</a></div>
                    <div className="footer__feedbacks">
                        <div itemProp="aggregateRating" itemScope itemType="https://schema.org/AggregateRating">
                            <meta itemProp="bestRating" content="5" />
                            {rating === null && <span className="loading">*</span>}<span itemProp="ratingValue">{rating?.average}</span><span>/5 stars from</span> {rating === null && <span className="loading">*</span>}<span itemProp="reviewCount">{rating?.count}</span> feedbacks
                        </div>
                    </div>
                </div>
            </footer>

            {isLoading === true && <div className="loading"></div>}
        </>
    );
}
