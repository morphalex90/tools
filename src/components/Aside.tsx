import { type FormEvent, useState } from 'react';
import axios, { errorMessage } from '../lib/axios';
import '../sass/aside.scss'

const OPTIONS = [
    { vote: 1, label: '1 star (bad)' },
    { vote: 2, label: '2 stars (poor)' },
    { vote: 3, label: '3 stars (okay)' },
    { vote: 4, label: '4 stars (good)' },
    { vote: 5, label: '5 stars (great)' },
];

export default function Aside() {
    const [vote, setVote] = useState<number | null>(null);
    const [isConfirming, setIsConfirming] = useState(false);
    const [response, setResponse] = useState<string | null>(null);
    const [isError, setIsError] = useState(false);

    // A vote cannot be changed later, so ask for confirmation first (WCAG 3.3.6).
    const review = (e: FormEvent) => {
        e.preventDefault();
        setResponse(null);

        if (vote === null) {
            setIsError(true);
            setResponse('Choose a number of stars first.');
            return;
        }

        setIsError(false);
        setIsConfirming(true);
    }

    const confirm = () => {
        setIsConfirming(false);

        axios
            .post<{ message: string }>('/api/v1/tools/star', { vote })
            .then((res) => { setIsError(false); setResponse(res.data.message); })
            .catch((error: unknown) => { setIsError(true); setResponse(errorMessage(error)); });
    }

    return (
        <aside className="aside" aria-labelledby="feedback-title">
            <h2 id="feedback-title">Feedback</h2>
            <form className="feedback" onSubmit={review}>
                <fieldset disabled={isConfirming}>
                    <legend>Is this tool useful to you? Give it a rating.</legend>
                    {OPTIONS.map((option) => (
                        <div className="radio" key={option.vote}>
                            <label>
                                <input type="radio" name="vote" value={option.vote} checked={vote === option.vote} onChange={() => setVote(option.vote)} /> {option.label}
                            </label>
                        </div>
                    ))}
                </fieldset>

                {isConfirming ? (
                    <div role="group" aria-labelledby="feedback-confirm">
                        <p id="feedback-confirm">Send a rating of {vote} {vote === 1 ? 'star' : 'stars'}? You cannot change it later.</p>
                        <div className="feedback__actions">
                            <button type="button" className="btn" onClick={confirm} autoFocus>Yes, send it</button>
                            <button type="button" className="btn btn--secondary" onClick={() => setIsConfirming(false)}>No, change it</button>
                        </div>
                    </div>
                ) : (
                    <button type="submit" className="btn">Send rating</button>
                )}

                <div className={'feedback__response' + (isError ? ' error' : '')} role="status">{response}</div>
            </form>
        </aside>
    );
}
