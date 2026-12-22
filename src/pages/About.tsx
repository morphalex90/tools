import Layout from '../components/Layout';
import { PAGES } from '../seo';

export default function About() {
	return (
		<Layout page="about" seo={PAGES.about}>
			<div className="main__content">
				<h1>About</h1>
				<p>
					This tool helps you find and fix common search engine optimization (SEO) problems on a web page.
					SEO means making a page easier for search engines like Google to find and understand.
				</p>
				<p>
					Enter the address of a page. The tool reads the page and lists its links, images, headings,
					meta tags, robots.txt file, sitemap and structured data, and points out common mistakes.
				</p>
			</div>
		</Layout>
	);
}
