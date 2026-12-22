import { type ReactNode, useId, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';

import ExternalLink from '../components/ExternalLink';
import Layout from '../components/Layout';
import { SITE_NAME } from '../seo';
import axios, { errorMessage, isHttpUrl } from '../lib/axios';
import { useApi } from '../lib/useApi';
import { userAgentLabel } from '../lib/userAgents';
import '../sass/tabs.scss'
import '../sass/table.scss'
import '../sass/scan.scss'

// All scanned-page values are rendered as text by React (never as HTML):
// they come from third-party sites and must be treated as untrusted.

interface ScanResponse {
	scan: { url: string, user_agent: string, created_at: string },
	results: ScanResults | null,
}

type CheckStatus = 'pass' | 'warn' | 'fail' | 'info';

interface ScanResults {
	checks: { area: string, status: CheckStatus, message: string }[],
	page: PageInfo,
	indexability: { indexable: boolean, reasons: string[], canonical_elsewhere: boolean },
	social: {
		tags: Record<string, string>,
		missing: string[],
		preview: { title: string, description: string, image: string, site: string },
	},
	comparison: {
		compared_as: string,
		status: 'compared' | 'failed' | 'skipped',
		differences: { field: string, label: string, scanned: string | number, other: string | number }[],
	},
	links: ListResponse<StepLink>,
	images: ListResponse<StepImage>,
	headings: ListResponse<StepHeading>,
	meta: ListResponse<StepMeta>,
	robots: RobotsResult,
	sitemap: SitemapResult,
	others: ListResponse<StepOther>,
	structured_data: ListResponse<StepStructuredData>,
	pagespeed?: PageSpeedResult,
}

interface PageInfo {
	url: string,
	status: number,
	redirects: { url: string, status: number }[],
	time_ms: number,
	size_bytes: number,
	title: string,
	title_length: number,
	description: string,
	description_length: number,
	lang: string,
	viewport: string,
	charset: string,
	canonical: string,
	meta_robots: string,
	x_robots_tag: string,
	hsts: boolean,
	mixed_content: string[],
	word_count: number,
}

interface ListResponse<T> {
	count: number,
	response: T[],
}

interface FileResult {
	found: boolean,
	status: number | null,
	valid?: boolean,
	content: string,
	truncated?: boolean,
}

interface RobotsResult extends FileResult {
	sitemaps: string[],
	googlebot_allowed: boolean,
}

interface SitemapResult extends FileResult {
	source: string,
	is_index: boolean,
	url_count: number,
	listed: boolean | null,
}

interface PageSpeedResult {
	tested_at: string,
	score: number | null,
	field: Metric[],
	lab: Metric[],
}

interface Metric {
	label: string,
	value: string,
	rating: '' | 'good' | 'needs_improvement' | 'poor',
}

interface StepLink {
	title: string,
	title_attribute: string,
	href: string,
	internal: boolean,
	internal_text: string,
	image: string,
	target: string,
	rel: string,
	class: string,
	id: string,
	status: number | null,
	check: 'ok' | 'redirect' | 'broken' | 'unreachable' | 'not_checked',
}

interface StepImage {
	error_title: string,
	image: string,
	data_src: string,
	alt: string,
	title: string,
	height: string,
	width: string,
	missing_dimensions: boolean,
	class: string,
	id: string,
	size_bytes: number | null,
	content_type: string,
	large: boolean,
	legacy_format: boolean,
}

interface StepHeading {
	type: string,
	text: string,
	class: string,
	id: string,
}

interface StepMeta {
	type: string,
	label: string,
	content: string,
	color: string,
}

interface StepOther {
	type: string,
	code: string,
	color: string,
	value: string,
	issues: string[],
}

interface StepStructuredData {
	type: string,
	schema: string[],
	valid: boolean,
	problems: string[],
	value: unknown,
}

const STATUS_TEXT: Record<CheckStatus, { icon: string, label: string, one: string, many: string }> = {
	fail: { icon: '✗', label: 'Problem', one: 'problem', many: 'problems' },
	warn: { icon: '!', label: 'Warning', one: 'warning', many: 'warnings' },
	info: { icon: 'i', label: 'Tip', one: 'tip', many: 'tips' },
	pass: { icon: '✓', label: 'Passed', one: 'passed', many: 'passed' },
};

/**
 * Result shown with an icon and words, never with colour alone (WCAG 1.4.1).
 */
function Status({ status, children }: { status: CheckStatus, children?: ReactNode }) {
	const className = { pass: 'check--ok', fail: 'check--bad', warn: 'check--warn', info: 'check--info' }[status];

	return (
		<span className={'check ' + className}>
			<span aria-hidden="true">{STATUS_TEXT[status].icon} </span>
			{children ?? STATUS_TEXT[status].label}
		</span>
	);
}

function Check({ ok, okText = 'OK', badText }: { ok: boolean, okText?: string, badText: string }) {
	return <Status status={ok ? 'pass' : 'fail'}>{ok ? okText : badText}</Status>;
}

function Issue({ text }: { text: string }) {
	return text === '' ? <Check ok badText="" /> : <Status status="warn">{text}</Status>;
}

/**
 * Heading and plain-language explanation for each result tab (WCAG 2.4.10, 3.1.3).
 */
function PanelIntro({ title, children }: { title: string, children: ReactNode }) {
	return (
		<>
			<h2>{title}</h2>
			<p>{children}</p>
		</>
	);
}

function StepTable<T>({ list, caption, headers, row }: {
	list: ListResponse<T>,
	caption: string,
	headers: string[],
	row: (item: T) => ReactNode,
}) {
	const captionId = useId();

	if (list.response.length === 0) {
		return <p>Nothing found.</p>;
	}

	return (
		<div className="table-scroll" role="region" aria-labelledby={captionId} tabIndex={0}>
			<table className="table">
				<caption id={captionId} className="visually-hidden">{caption}</caption>
				<thead>
					<tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr>
				</thead>
				<tbody>
					{list.response.map((item, key) => <tr key={key}>{row(item)}</tr>)}
				</tbody>
			</table>
			{list.count > list.response.length && <p>Showing the first {list.response.length} of {list.count}.</p>}
		</div>
	);
}

function FileContent({ file, name }: { file: FileResult, name: string }) {
	return (
		<>
			{file.content === '' ? <p>The file is empty.</p> : <pre tabIndex={0} aria-label={`Contents of ${name}`}>{file.content}</pre>}
			{file.truncated && <p>The file is very long: only the beginning is shown.</p>}
		</>
	);
}

function ImageLink({ url, label }: { url: string, label: string }) {
	if (!isHttpUrl(url)) {
		return <>{url}</>;
	}

	return (
		<ExternalLink href={url} nofollow>
			<img src={url} alt={label} loading="lazy" referrerPolicy="no-referrer" style={{ maxWidth: '200px' }} />
		</ExternalLink>
	);
}

function formatBytes(bytes: number | null): string {
	if (bytes === null) {
		return '';
	}

	return bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`;
}

function count(list: ListResponse<unknown>): string {
	return ` (${list.count})`;
}

function LinkCheck({ link }: { link: StepLink }) {
	switch (link.check) {
		case 'ok': return <Status status="pass">OK ({link.status})</Status>;
		case 'redirect': return <Status status="warn">Redirects ({link.status})</Status>;
		case 'broken': return <Status status="fail">Broken ({link.status})</Status>;
		case 'unreachable': return <Status status="fail">Not reachable</Status>;
		default: return <>{link.internal ? 'Not checked' : 'Other site, not checked'}</>;
	}
}

function Overview({ results }: { results: ScanResults }) {
	const { page, indexability, social, comparison } = results;
	const totals = (['fail', 'warn', 'info', 'pass'] as CheckStatus[])
		.map((status) => ({ status, total: results.checks.filter((check) => check.status === status).length }))
		.filter(({ total }) => total > 0);

	return (
		<>
			<PanelIntro title="Overview">
				A summary of everything that was checked. Problems are listed first, then warnings, tips and passed checks.
			</PanelIntro>

			<p className="scan__summary">
				{totals.map(({ status, total }, index) => (
					<span key={status}>{index > 0 && ', '}<Status status={status}>{total} {total === 1 ? STATUS_TEXT[status].one : STATUS_TEXT[status].many}</Status></span>
				))}
			</p>

			<ul className="scan__checks" aria-label="Checks">
				{results.checks.map((check, index) => (
					<li key={index}>
						<span className="scan__area">{check.area}</span>
						<span><Status status={check.status}><span className="visually-hidden">{STATUS_TEXT[check.status].label}: </span>{check.message}</Status></span>
					</li>
				))}
			</ul>

			<h3>Page details</h3>
			<dl className="scan__facts">
				<dt>Final address</dt><dd><ExternalLink href={page.url} nofollow /></dd>
				<dt>Status code</dt><dd>{page.status}</dd>
				<dt>Redirects</dt>
				<dd>{page.redirects.length === 0 ? 'None' : page.redirects.map((redirect) => `${redirect.url} (${redirect.status})`).join(' → ') + ' → ' + page.url}</dd>
				<dt>Response time</dt><dd>{page.time_ms} ms</dd>
				<dt>HTML size</dt><dd>{formatBytes(page.size_bytes)}</dd>
				<dt>Title</dt><dd>{page.title || 'None'} ({page.title_length} characters)</dd>
				<dt>Meta description</dt><dd>{page.description || 'None'} ({page.description_length} characters)</dd>
				<dt>Number of words</dt><dd>{page.word_count}</dd>
				<dt>Language</dt><dd>{page.lang || 'Not set'}</dd>
				<dt>Canonical</dt><dd>{page.canonical || 'None'}</dd>
				<dt>Robots meta tag</dt><dd>{page.meta_robots || 'None'}</dd>
				<dt>X-Robots-Tag header</dt><dd>{page.x_robots_tag || 'None'}</dd>
				<dt>Can be indexed</dt>
				<dd>{indexability.indexable ? <Check ok okText="Yes" badText="" /> : <Check ok={false} badText={'No: ' + indexability.reasons.join(' ')} />}</dd>
				{page.mixed_content.length > 0 && (
					<>
						<dt>Insecure files</dt>
						<dd>{page.mixed_content.join(', ')}</dd>
					</>
				)}
			</dl>

			<h3>Social sharing preview</h3>
			<p>Roughly how a link to this page looks when shared on social networks and in chat apps.</p>
			<div className="scan__preview">
				{isHttpUrl(social.preview.image) && <img src={social.preview.image} alt="" loading="lazy" referrerPolicy="no-referrer" />}
				<div>
					<p className="scan__preview-site">{social.preview.site}</p>
					<p><strong>{social.preview.title || 'No title'}</strong></p>
					<p>{social.preview.description || 'No description'}</p>
				</div>
			</div>
			{social.missing.length > 0 && <p><Status status="warn">Missing tags: {social.missing.join(', ')}</Status></p>}

			<h3>Search engines and browsers</h3>
			{comparison.status === 'compared' && (
				<>
					<p>The page was also loaded as {userAgentLabel(comparison.compared_as)}, to see if it shows different content to search engines and to people.</p>
					{comparison.differences.length === 0
						? <p><Check ok okText="No differences were found." badText="" /></p>
						: <StepTable list={{ count: comparison.differences.length, response: comparison.differences }} caption="Differences between visitor types" headers={['What', 'Scanned version', userAgentLabel(comparison.compared_as)]} row={(difference) => (
							<>
								<td>{difference.label}</td>
								<td>{String(difference.scanned)}</td>
								<td>{String(difference.other)}</td>
							</>
						)} />}
				</>
			)}
			{comparison.status === 'failed' && <p>The page could not be loaded as {userAgentLabel(comparison.compared_as)}.</p>}
			{comparison.status === 'skipped' && <p>This comparison was skipped to keep the scan fast.</p>}
		</>
	);
}

function Speed({ scanUuid, result, onResult }: { scanUuid: string, result?: PageSpeedResult, onResult: (result: PageSpeedResult) => void }) {
	const [isRunning, setIsRunning] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const run = () => {
		setError(null);
		setIsRunning(true);

		axios.post<ScanResponse>(`/api/v1/tools/scans/${encodeURIComponent(scanUuid)}/pagespeed`, null, { timeout: 120000 })
			.then((response) => {
				if (response.data.results?.pagespeed) {
					onResult(response.data.results.pagespeed);
				}
			})
			.catch((err: unknown) => setError(errorMessage(err)))
			.finally(() => setIsRunning(false));
	};

	const ratingStatus = (rating: Metric['rating']): CheckStatus => (rating === 'good' ? 'pass' : rating === 'poor' ? 'fail' : rating === '' ? 'info' : 'warn');
	const ratingLabel = { good: 'Good', needs_improvement: 'Needs improvement', poor: 'Poor', '': 'No rating' };

	const metrics = (list: Metric[], caption: string) => (
		<StepTable list={{ count: list.length, response: list }} caption={caption} headers={['Measure', 'Value', 'Rating']} row={(metric) => (
			<>
				<td>{metric.label}</td>
				<td>{metric.value}</td>
				<td><Status status={ratingStatus(metric.rating)}>{ratingLabel[metric.rating]}</Status></td>
			</>
		)} />
	);

	return (
		<>
			<PanelIntro title="Speed">
				How fast the page loads on a phone, measured by Google PageSpeed Insights. Core Web Vitals are Google&apos;s main
				speed measures: how fast the main content appears, how fast the page reacts, and how much it moves while loading.
			</PanelIntro>

			{!result && (
				<>
					<p>The test runs on Google&apos;s servers and takes up to a minute. The page address is sent to Google.</p>
					<button type="button" className="btn" onClick={run} disabled={isRunning}>{isRunning ? 'Testing…' : 'Run speed test'}</button>
					<p className="hint" role="status">{isRunning ? 'Running the speed test. This can take up to a minute.' : ''}</p>
					{error && <p className="error" role="alert">{error}</p>}
				</>
			)}

			{result && (
				<>
					<p>Tested on <time dateTime={result.tested_at}>{new Date(result.tested_at).toLocaleString()}</time>, as a phone.</p>
					{result.score !== null && <p>Performance score: <span className="scan__score">{result.score}</span> out of 100</p>}

					<h3>Real visitors (last 28 days)</h3>
					{result.field.length > 0
						? metrics(result.field, 'Core Web Vitals from real visitors')
						: <p>Google does not have enough data from real visitors for this page yet.</p>}

					<h3>Lab test</h3>
					{metrics(result.lab, 'Lab test measures')}
				</>
			)}
		</>
	);
}

export default function Scan() {
	const { scan_uuid } = useParams();
	const uuid = scan_uuid ?? '';
	const scan = useApi<ScanResponse>('/api/v1/tools/scans/' + encodeURIComponent(uuid));
	const [pageSpeed, setPageSpeed] = useState<PageSpeedResult | undefined>(undefined);

	const results = scan.data?.results ?? null;
	const seo = useMemo(() => ({
		path: null,
		title: `${scan.data ? `Scan of ${scan.data.scan.url}` : 'Scan'} | ${SITE_NAME}`,
		description: 'SEO scan results.',
		noindex: true,
	}), [scan.data]);
	const status = scan.error ? scan.error : scan.data ? 'Scan results loaded.' : '';
	const problems = results ? results.checks.filter((check) => check.status === 'fail').length : 0;

	return (
		<Layout page="scan" seo={seo} status={status} isLoading={scan.loading}>
			{/* React hoists this into <head>; the X-Robots-Tag header in public/_headers covers crawlers that skip JS. */}
			<meta name="robots" content="noindex, nofollow" />
			<div className="main__content">
				{scan.error && (
					<>
						<h1>Scan not available</h1>
						<p className="error">{scan.error}</p>
					</>
				)}

				{scan.data && (
					<>
						<h1>
							Scan of {scan.data.scan.url}, made on{' '}
							<time dateTime={scan.data.scan.created_at}>{new Date(scan.data.scan.created_at).toLocaleString()}</time>
						</h1>
						<p>Visited as: {userAgentLabel(scan.data.scan.user_agent)}</p>

						{results === null && <p className="error">The results of this scan are no longer available. Scan the page again from the home page.</p>}

						{results !== null && <Tabs>
							<TabList aria-label="Scan results">
								<Tab>Overview{problems > 0 ? ` (${problems} problem${problems === 1 ? '' : 's'})` : ''}</Tab>
								<Tab>Links{count(results.links)}</Tab>
								<Tab>Images{count(results.images)}</Tab>
								<Tab>Headings{count(results.headings)}</Tab>
								<Tab>Meta tags{count(results.meta)}</Tab>
								<Tab>robots.txt</Tab>
								<Tab>Sitemap</Tab>
								<Tab>Canonical and languages{count(results.others)}</Tab>
								<Tab>Structured data{count(results.structured_data)}</Tab>
								<Tab>Speed</Tab>
							</TabList>

							<TabPanel>
								<Overview results={results} />
							</TabPanel>

							<TabPanel>
								<PanelIntro title="Links">
									Every link on the page. Links to the same site are opened to check that they work; links to other sites are not.
									A link can also have a title: a short text that describes where it goes.
								</PanelIntro>
								<StepTable list={results.links} caption="Links on the page" headers={['Address', 'Link text', 'Works?', 'Title', 'Check', 'Target', 'Rel', 'Class', 'ID']} row={(link) => (
									<>
										<td><ExternalLink href={link.href} nofollow /></td>
										<td>{link.image !== '' ? <ImageLink url={link.image} label={`Image inside the link to ${link.href}`} /> : link.internal_text}</td>
										<td><LinkCheck link={link} /></td>
										<td>{link.title_attribute}</td>
										<td><Issue text={link.title} /></td>
										<td>{link.target}</td>
										<td>{link.rel}</td>
										<td>{link.class}</td>
										<td>{link.id}</td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<PanelIntro title="Images">
									Every image on the page. An image should have alternative text (alt): a short description for people who cannot see it.
									It should also have a width and height, so the page does not jump while loading, and be small enough to load quickly.
								</PanelIntro>
								<StepTable list={results.images} caption="Images on the page" headers={['Image', 'Alternative text', 'Check', 'Size', 'Format', 'Width × height', 'Lazy source', 'Title', 'Class', 'ID']} row={(image) => (
									<>
										<td><ImageLink url={image.image} label={image.alt !== '' ? image.alt : `Image at ${image.image}`} /></td>
										<td>{image.alt}</td>
										<td><Issue text={image.error_title} /></td>
										<td>{image.large ? <Status status="warn">{formatBytes(image.size_bytes)}, large</Status> : formatBytes(image.size_bytes)}</td>
										<td>{image.legacy_format ? <Status status="info">{image.content_type.replace('image/', '')}: WebP or AVIF would be smaller</Status> : image.content_type.replace('image/', '')}</td>
										<td>{image.missing_dimensions ? <Status status="warn">Missing</Status> : `${image.width} × ${image.height}`}</td>
										<td>{image.data_src}</td>
										<td>{image.title}</td>
										<td>{image.class}</td>
										<td>{image.id}</td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<PanelIntro title="Headings">
									The headings of the page (levels H1 to H6), in the order they appear. A page should usually have one H1, the main title,
									and should not skip levels (for example from H2 straight to H4).
								</PanelIntro>
								<StepTable list={results.headings} caption="Headings on the page" headers={['Level', 'Text', 'Class', 'ID']} row={(heading) => (
									<>
										<td>{heading.type}</td>
										<td>{heading.text}</td>
										<td>{heading.class}</td>
										<td>{heading.id}</td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<PanelIntro title="Meta tags">
									Meta tags are hidden notes in the page for search engines and social networks, such as the page description.
									Addresses (og:url, twitter:url) are checked against the scanned address, and images (og:image, twitter:image) are checked to see if they load.
								</PanelIntro>
								<StepTable list={results.meta} caption="Meta tags on the page" headers={['Type', 'Name', 'Content', 'Check']} row={(item) => (
									<>
										<td>{item.type}</td>
										<td>{item.label}</td>
										<td>
											{item.label === 'theme-color' && <span className="swatch" style={{ backgroundColor: item.content }} aria-hidden="true"></span>}
											{item.content}
										</td>
										<td>
											{item.color === 'green' && <Check ok badText="" />}
											{item.color === 'red' && <Check ok={false} badText={item.label.endsWith(':image') ? 'Image does not load' : 'Does not match the scanned address'} />}
										</td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<PanelIntro title="robots.txt">
									robots.txt is a file that tells search engines which parts of a site they may visit.
								</PanelIntro>
								{!results.robots.found
									? <p><Check ok={false} badText={`robots.txt was not found${results.robots.status ? ` (the server answered with error ${results.robots.status})` : ''}.`} /></p>
									: (
										<>
											<p>
												{results.robots.googlebot_allowed
													? <Check ok okText="Googlebot is allowed to visit the scanned page." badText="" />
													: <Check ok={false} badText="robots.txt blocks Googlebot from the scanned page." />}
											</p>
											<p>
												{results.robots.sitemaps.length > 0
													? <>Sitemaps listed: {results.robots.sitemaps.join(', ')}</>
													: <Status status="info">robots.txt does not list a sitemap.</Status>}
											</p>
											<FileContent file={results.robots} name="robots.txt" />
										</>
									)}
							</TabPanel>

							<TabPanel>
								<PanelIntro title="Sitemap">
									A sitemap is a file that lists the pages a site wants search engines to find. It is looked for in robots.txt first,
									then at /sitemap.xml. A sitemap index is a list of other sitemaps.
								</PanelIntro>
								{!results.sitemap.found
									? <p><Check ok={false} badText={`No sitemap was found at ${results.sitemap.source}${results.sitemap.status ? ` (error ${results.sitemap.status})` : ''}.`} /></p>
									: (
										<>
											<dl className="scan__facts">
												<dt>Address</dt><dd>{results.sitemap.source}</dd>
												<dt>Type</dt><dd>{results.sitemap.is_index ? 'Sitemap index (list of sitemaps)' : 'Sitemap'}</dd>
												<dt>Valid XML</dt><dd><Check ok={results.sitemap.valid ?? false} okText="Yes" badText="No" /></dd>
												<dt>Page addresses found</dt><dd>{results.sitemap.url_count}</dd>
												<dt>Scanned page listed</dt>
												<dd>
													{results.sitemap.listed === null
														? 'Could not be checked'
														: <Check ok={results.sitemap.listed} okText="Yes" badText="No" />}
												</dd>
											</dl>
											<FileContent file={results.sitemap} name="sitemap" />
										</>
									)}
							</TabPanel>

							<TabPanel>
								<PanelIntro title="Canonical and languages">
									The canonical address is the main address of this page, used when the same page can be reached at several addresses.
									Hreflang links point to versions of the page in other languages; each version should link back to the others.
								</PanelIntro>
								<StepTable list={results.others} caption="Canonical and language links" headers={['Type', 'Address', 'Check']} row={(other) => (
									<>
										<td>{other.type}</td>
										<td>{other.value}</td>
										<td>
											{other.color === 'green' && <Check ok okText="Matches the scanned address" badText="" />}
											{other.color === 'red' && <Check ok={false} badText="Does not match the scanned address" />}
											{other.code !== '' && (other.issues.length === 0
												? <Check ok badText="" />
												: other.issues.map((issue) => <div key={issue}><Status status="warn">{issue}</Status></div>))}
										</td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<PanelIntro title="Structured data">
									Structured data describes the content of the page to search engines in a fixed format (JSON-LD or Microdata), using types from schema.org.
									For common types, the properties Google needs for rich results (such as stars or prices in search results) are checked.
								</PanelIntro>
								<StepTable list={results.structured_data} caption="Structured data on the page" headers={['Format', 'Schema types', 'Check', 'Value']} row={(item) => (
									<>
										<td>{item.type}</td>
										<td>{item.schema.join(', ')}</td>
										<td>
											{!item.valid && <Check ok={false} badText="Invalid JSON" />}
											{item.valid && item.problems.length === 0 && <Check ok okText="Valid" badText="" />}
											{item.problems.map((problem) => <div key={problem}><Status status="warn">{problem}</Status></div>)}
										</td>
										<td><pre>{typeof item.value === 'string' ? item.value : JSON.stringify(item.value, null, 2)}</pre></td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<Speed scanUuid={uuid} result={pageSpeed ?? results.pagespeed} onResult={setPageSpeed} />
							</TabPanel>
						</Tabs>}
					</>
				)}
			</div>
		</Layout>
	);
}
