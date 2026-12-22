import { type FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios, { errorMessage } from '../lib/axios';
import { USER_AGENTS } from '../lib/userAgents';
import '../sass/searchbox.scss'

export default function SearchBox() {
    const navigate = useNavigate();
    const [url, setUrl] = useState('');
    const [optionsOpen, setOptionsOpen] = useState(false);
    const [userAgent, setUserAgent] = useState('default');
    const [authUsername, setAuthUsername] = useState('');
    const [authPassword, setAuthPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [authError, setAuthError] = useState<string | null>(null);

    const sendData = (e: FormEvent) => {
        e.preventDefault();
        setError(null);
        setAuthError(null);

        // Explain the problem in words instead of relying on the browser's pattern tooltip (WCAG 3.3.3).
        if (!/^https:\/\/\S+/i.test(url)) {
            setError('Enter a full web address that starts with https://, for example https://example.com');
            return;
        }

        if ((authUsername === '') !== (authPassword === '')) {
            setOptionsOpen(true);
            setAuthError('Enter both the username and the password, or leave both empty.');
            return;
        }

        setIsSubmitting(true);

        axios.post<{ uuid: string }>('/api/v1/tools/scans', {
            url,
            user_agent: userAgent,
            ...(authUsername !== '' ? { auth_username: authUsername, auth_password: authPassword } : {}),
        })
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

                <p className="hint" role="status">{isSubmitting ? 'Scanning the page. This can take up to a minute.' : ''}</p>

                {error && <p id="url-error" className="error" role="alert">{error}</p>}

                <div id="search-box-options" className="search-box__options" hidden={!optionsOpen}>
                    <div className="search-box__field">
                        <label htmlFor="user_agent">Visit the page as</label>
                        <p id="user-agent-hint" className="hint">
                            Some sites show different content to search engines or to phones. Pick who the scanner pretends to be.
                        </p>
                        <select id="user_agent" name="user_agent" className="search-box__input" aria-describedby="user-agent-hint" value={userAgent} onChange={(e) => setUserAgent(e.target.value)}>
                            {USER_AGENTS.map((agent) => <option key={agent.value} value={agent.value}>{agent.label}</option>)}
                        </select>
                    </div>

                    <fieldset className="search-box__fieldset" aria-describedby={'auth-hint' + (authError ? ' auth-error' : '')}>
                        <legend>Password-protected site</legend>
                        <p id="auth-hint" className="hint">
                            Only for sites that ask for a username and password in a browser pop-up (HTTP authentication).
                            They are sent over a secure connection, used only to read the page and never saved.
                            The scan results are saved, and anyone with the link to the scan can see them.
                        </p>

                        <div className="search-box__field">
                            <label htmlFor="auth_username">Username</label>
                            <input
                                type="text"
                                id="auth_username"
                                name="auth_username"
                                className="search-box__input"
                                autoComplete="off"
                                spellCheck={false}
                                maxLength={255}
                                aria-invalid={authError && authUsername === '' ? true : undefined}
                                value={authUsername}
                                onChange={(e) => setAuthUsername(e.target.value)}
                            />
                        </div>

                        <div className="search-box__field">
                            <label htmlFor="auth_password">Password</label>
                            <input
                                type="password"
                                id="auth_password"
                                name="auth_password"
                                className="search-box__input"
                                autoComplete="off"
                                maxLength={255}
                                aria-invalid={authError && authPassword === '' ? true : undefined}
                                value={authPassword}
                                onChange={(e) => setAuthPassword(e.target.value)}
                            />
                        </div>

                        {authError && <p id="auth-error" className="error" role="alert">{authError}</p>}
                    </fieldset>
                </div>
            </form>
        </section>
    );
}
