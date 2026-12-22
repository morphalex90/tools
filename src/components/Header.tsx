import { Link } from 'react-router-dom';
import ExternalLink from './ExternalLink';
import '../sass/header.scss'

export default function Header() {
    return (
        <header className="header">
            <div className="header__container">
                <div className="header__logo">
                    <Link to="/">Tools by Piero Nanni</Link>
                </div>

                <nav className="header__menu" aria-label="Main">
                    <ul>
                        <li><Link to="/">Home</Link></li>
                        <li><Link to="/about">About</Link></li>
                        <li><ExternalLink href="https://www.pieronanni.me/contact">Contact</ExternalLink></li>
                    </ul>
                </nav>
            </div>
        </header>
    );
}
