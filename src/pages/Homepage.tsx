import Layout from '../components/Layout';
import Aside from '../components/Aside';
import SearchBox from '../components/SearchBox';
import { PAGES } from '../seo';

const CHECKS = [
	['Title and meta description', 'whether they exist and have a good length for search results.'],
	['Indexing', 'whether search engines are allowed to show the page (robots meta tag, X-Robots-Tag header, robots.txt) and where the canonical link points.'],
	['Headings', 'whether there is one main H1 heading and no skipped heading levels.'],
	['Links', 'every link on the page, and whether links to the same site work, redirect or are broken.'],
	['Images', 'alternative text, width and height, file size and file format.'],
	['robots.txt and sitemap', 'whether they exist, whether the page is listed in the sitemap, and sitemap indexes.'],
	['Languages', 'hreflang links to versions of the page in other languages, and whether they link back.'],
	['Structured data', 'JSON-LD and Microdata, and missing properties for Google rich results.'],
	['Social sharing', 'Open Graph and Twitter tags, with a preview of the shared link.'],
	['Search engines and browsers', 'whether the page shows different content to Googlebot and to people.'],
	['Speed', 'Core Web Vitals and a lab test from Google PageSpeed Insights.'],
];

export default function Homepage() {
	return (
		<Layout page="homepage" seo={PAGES.home}>
			<div className="main__content">
				<h1>Free SEO checker for any web page</h1>
				<p>
					Check a web page for common search engine optimization (SEO) problems.
					SEO means making a page easier for search engines like Google to find and understand.
				</p>
				<SearchBox />

				<h2>What this tool checks</h2>
				<ul>
					{CHECKS.map(([name, text]) => <li key={name}><strong>{name}</strong>: {text}</li>)}
				</ul>

				<h2>Questions and answers</h2>

				<h3>Is it free?</h3>
				<p>Yes. There is no account, no limit on features and no advertising.</p>

				<h3>Can I scan a page that needs a password?</h3>
				<p>
					Yes, if the site uses a browser pop-up for the password (HTTP authentication). Open the options next to the
					Scan button and enter the username and password. They are used only to read the page and are never saved.
				</p>

				<h3>Can I see the page as Google sees it?</h3>
				<p>
					Yes. In the options, choose to visit the page as Googlebot for smartphones or for desktops. Every scan also
					compares what search engines and browsers get, to spot pages that show them different content.
				</p>

				<h3>Can I share the results?</h3>
				<p>
					Yes. Each scan has its own address that you can share. The results are saved, so the link shows the page as it
					was when it was scanned. Scan results are not shown in search engines.
				</p>
			</div>
			<Aside />
		</Layout>
	);
}
