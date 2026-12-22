import { type ChangeEvent, type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios, { errorMessage } from '../lib/axios';
import '../sass/searchbox.scss'

export default function SearchBox() {
    const navigate = useNavigate();
    const [url, setUrl] = useState('');
    const [optionsToggle, setOptionsToggle] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sendData = (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);

        axios.post<{ uuid: string }>('/api/v1/tools/scans', { url })
            .then((response) => navigate('/scan/' + response.data.uuid))
            .catch((err: unknown) => setError(errorMessage(err)))
            .finally(() => setIsSubmitting(false));
    }

    return (
        <section className="search-box">
            <div className="search-box__container">
                <form className="inspect" onSubmit={sendData}>
                    <label htmlFor="url" className="visually-hidden">Url</label>
                    <input type="url" name="url" id="url" className="search-box__url" required pattern="https://.*" title="Only https:// URLs can be scanned" placeholder="https://" value={url} onChange={(e: ChangeEvent<HTMLInputElement>) => setUrl(e.target.value)} maxLength={255} />
                    <button type="submit" className="btn" disabled={isSubmitting}>{isSubmitting ? 'Scanning…' : 'Scan'}</button>
                    <button type="button" className="btn" onClick={() => setOptionsToggle(!optionsToggle)}>Options</button>

                    {error && <p className="error" role="alert">{error}</p>}

                    <div className={'search-box__options' + (optionsToggle === false ? '' : ' --open')}>
                        <br />
                        <div>Work in Progress!</div>
                    </div>
                </form>
            </div>
        </section>
    );
}
