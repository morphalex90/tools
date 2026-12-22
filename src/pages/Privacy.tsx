import { Link } from 'react-router-dom';
import ExternalLink from '../components/ExternalLink';
import Layout from '../components/Layout';
import { PAGES } from '../seo';

const LAST_UPDATED = '2026-12-22';
const LAST_UPDATED_TEXT = '22 December 2026';
const CONTACT_URL = 'https://www.pieronanni.me/contact';

export default function Privacy() {
	return (
		<Layout page="privacy" seo={PAGES.privacy}>
			<div className="main__content">
				<h1>Privacy policy</h1>
				<p>
					Last updated: <time dateTime={LAST_UPDATED}>{LAST_UPDATED_TEXT}</time>
				</p>
				<p>
					This page explains what information Tools by Piero Nanni saves when you use it, why, and for how long.
					In short: we save only what the tool needs to work and to stop abuse. We do not use cookies,
					we do not track you, and we do not sell or share your information for advertising.
				</p>

				<h2>Who is responsible</h2>
				<p>
					This website is run by Piero Nanni. If you have a question about your information, or want to use any of
					the rights listed below, use the <ExternalLink href={CONTACT_URL}>contact form</ExternalLink>.
				</p>

				<h2>What we save</h2>

				<h3>When you scan a page</h3>
				<ul>
					<li>The address of the page you scanned.</li>
					<li>Who the scanner pretended to be (for example &quot;Googlebot, smartphone&quot;).</li>
					<li>The date and time of the scan.</li>
					<li>Your IP address (the number that identifies your internet connection).</li>
					<li>
						The results of the scan: the links, images, headings, meta tags, robots.txt file, sitemap and structured
						data found on the page.
					</li>
				</ul>
				<p>
					<strong>Anyone who has the link to a scan can see its results.</strong> The link contains a long random code,
					so it cannot be guessed, but it can be shared. This is also true for pages behind a password: if you scan one,
					what the scanner found on it is saved and visible to anyone with the link.
				</p>
				<p>
					If you enter a username and password for a protected site, they are sent over a secure connection and used only
					to read the page. They are never saved.
				</p>

				<h3>When you run a speed test</h3>
				<p>
					The speed test is run by Google PageSpeed Insights. When you start it, the address of the scanned page is sent
					to Google, and the result is saved with the scan. Nothing about you is sent to Google by this tool.
				</p>

				<h3>When you rate the tool</h3>
				<ul>
					<li>The number of stars you chose.</li>
					<li>Your IP address, so that each connection can vote only once.</li>
					<li>The date and time of the vote.</li>
				</ul>

				<h3>To protect the service</h3>
				<p>
					To stop people from overloading the tool, we count how many requests come from each IP address.
					These counters are kept for at most 24 hours. The companies that host this website (Netlify) and protect
					its server (Cloudflare) may also keep standard technical logs, such as IP addresses and the pages requested,
					for a short time and under their own privacy policies.
				</p>

				<h3>What we do not do</h3>
				<ul>
					<li>We do not use cookies or similar tracking technology.</li>
					<li>We do not use analytics or advertising tools.</li>
					<li>We do not ask for your name or email address.</li>
					<li>We do not sell your information or share it with anyone, except Netlify, Cloudflare and, for speed tests, Google, as described above.</li>
				</ul>

				<h2>Why we save it</h2>
				<p>
					Under the European General Data Protection Regulation (GDPR), we rely on our legitimate interest
					(Article 6(1)(f)): to provide the scans you ask for, to let you come back to your results, to count
					each vote only once, and to keep the service safe from abuse.
				</p>

				<h2>How long we keep it</h2>
				<p>
					Scans and votes are kept with no fixed end date, so that links to scans keep working. You can ask
					us to delete a scan or a vote at any time (see below). Request counters are deleted after at most 24 hours.
				</p>

				<h2>Your rights</h2>
				<p>You have the right to:</p>
				<ul>
					<li>ask which information we have about you, and get a copy of it;</li>
					<li>ask us to correct it;</li>
					<li>ask us to delete it;</li>
					<li>ask us to limit how we use it, or object to how we use it;</li>
					<li>complain to the data protection authority in your country.</li>
				</ul>
				<p>
					To delete a scan, send us its link through the <ExternalLink href={CONTACT_URL}>contact form</ExternalLink>.
					For other requests, tell us your IP address and roughly when you used the tool, so we can find your information.
				</p>

				<h2>Changes to this policy</h2>
				<p>
					If we change how we use your information, we will update this page and the date at the top.
				</p>

				<p><Link to="/">Back to the home page</Link></p>
			</div>
		</Layout>
	);
}
