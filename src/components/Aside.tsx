import { type FormEvent, useState } from 'react';
import axios, { errorMessage } from '../lib/axios';
import '../sass/aside.scss'

const OPTIONS = [
    { vote: 1, label: '1 star (crappy)' },
    { vote: 2, label: '2 star (indecent)' },
    { vote: 3, label: '3 star (medium)' },
    { vote: 4, label: '4 star (not bad)' },
    { vote: 5, label: '5 star (superbe)' },
];

export default function Aside() {
    const [vote, setVote] = useState<number | null>(null);
    const [response, setResponse] = useState<string | null>(null);

    const feedbackSubmit = (e: FormEvent) => {
        e.preventDefault();
        setResponse(null);

        axios
            .post<{ message: string }>('/api/v1/tools/star', { vote })
            .then((res) => setResponse(res.data.message))
            .catch((error: unknown) => setResponse(errorMessage(error)));
    }

    return (
        <aside className="aside">
            <div className="aside__container">
                <p>Do you find this tool useful? Let me know what do you think</p>
                <form className="feedback" onSubmit={feedbackSubmit}>
                    {OPTIONS.map((option) => (
                        <div className="radio" key={option.vote}>
                            <label>
                                <input type="radio" name="vote" value={option.vote} onChange={() => setVote(option.vote)} required /> {option.label}
                            </label>
                        </div>
                    ))}
                    <button type="submit" className="btn">Submit</button>
                    <div className="feedback__response" role="status">{response}</div>
                </form>
            </div>
        </aside>
    );
}
