import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios, { errorMessage } from '../lib/axios';
import '../sass/searchbox.scss'

export default function SearchBox() {
    const navigate = useNavigate();
    const [url, setUrl] = useState('');
    const [optionsOpen, setOptionsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sendData = (e: FormEvent) => {
        e.preventDefault();
        setError(null);

        // Explain the problem in words instead of relying on the browser's pattern tooltip (WCAG 3.3.3).
        if (!/^https:\/\/\S+/i.test(url)) {
            setError('Enter a full web address that starts with https://, for example https://example.com');
            return;
        }

        setIsSubmitting(true);

        axios.post<{ uuid: string }>('/api/v1/tools/scans', { url })
            .then((response) => navigate('/scan/' + response.data.uuid))
            .catch((err: unknown) => setError(errorMessage(err)))
            .finally(() => setIsSubmitting(false));
    }

    return (
        <section className="search-box" aria-labelledby="search-box-title">
            <h2 id="search-box-title" className="visually-hidden">Scan a web page</h2>
            <form className="inspect" onSubmit={sendData} noValidate>
                <label htmlFor="url">Web page address</label>
                <p id="url-hint" className="hint">It must start with https://, for example https://example.com</p>

                <div className="search-box__row">
                    <input
                        type="url"
                        name="url"
                        id="url"
                        className="search-box__url"
                        autoComplete="url"
                        required
                        aria-describedby={'url-hint' + (error ? ' url-error' : '')}
                        aria-invalid={error ? true : undefined}
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        maxLength={255}
                    />
                    <button type="submit" className="btn" disabled={isSubmitting}>{isSubmitting ? 'Scanning…' : 'Scan'}</button>
                    <button type="button" className="btn btn--secondary" aria-expanded={optionsOpen} aria-controls="search-box-options" onClick={() => setOptionsOpen(!optionsOpen)}>
                        Options
                    </button>
                </div>

                {error && <p id="url-error" className="error" role="alert">{error}</p>}

                <div id="search-box-options" className="search-box__options" hidden={!optionsOpen}>
                    <p>More options are coming soon.</p>
                </div>
            </form>
        </section>
    );
}
