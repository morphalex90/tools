import Layout from '../components/Layout';
import Aside from '../components/Aside';
import SearchBox from '../components/SearchBox';

export default function Homepage() {
	return (
		<Layout page="homepage">
			<div className="main__content">
				<h1>Tools by Piero Nanni</h1>
				<p>
					Check a web page for common search engine optimization (SEO) problems.
					SEO means making a page easier for search engines like Google to find and understand.
				</p>
				<SearchBox />
			</div>
			<Aside />
		</Layout>
	);
}
