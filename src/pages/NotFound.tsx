import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { PAGES } from '../seo';

export default function NotFound() {
	return (
		<Layout page="not-found" seo={PAGES.notFound}>
			<div className="main__content">
				<h1>Page not found</h1>
				<p>There is no page at this address. It may have moved, or the address may be mistyped.</p>
				<p><Link to="/">Go to the home page to scan a page</Link></p>
			</div>
		</Layout>
	);
}
