import { type ReactNode, useId } from 'react';
import { useParams } from 'react-router-dom';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';

import ExternalLink from '../components/ExternalLink';
import Layout from '../components/Layout';
import { isHttpUrl } from '../lib/axios';
import { type ApiState, useApi } from '../lib/useApi';
import { userAgentLabel } from '../lib/userAgents';
import '../sass/tabs.scss'
import '../sass/table.scss'

// All scanned-page values are rendered as text by React (never as HTML):
// they come from third-party sites and must be treated as untrusted.

interface ScanResponse {
	scan: { url: string, user_agent: string, created_at: string },
}

interface ListResponse<T> {
	count: number,
	response: T[],
}

interface FileResponse {
	response: { found: boolean, status: number | null, valid?: boolean, content: string },
}

interface StepLink {
	title: string,
	title_attribute: string,
	href: string,
	internal_text: string,
	image: string,
	target: string,
	rel: string,
	class: string,
	id: string,
}

interface StepImage {
	error_title: string,
	image: string,
	data_src: string,
	alt: string,
	title: string,
	height: string,
	width: string,
	class: string,
	id: string,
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
	color: string,
	value: string,
}

interface StepStructuredData {
	type: string,
	schema: string[],
	valid: boolean,
	value: unknown,
}

/**
 * Pass/fail result shown with an icon and words, never with colour alone (WCAG 1.4.1).
 */
function Check({ ok, okText = 'OK', badText }: { ok: boolean, okText?: string, badText: string }) {
	return (
		<span className={'check ' + (ok ? 'check--ok' : 'check--bad')}>
			<span aria-hidden="true">{ok ? '✓ ' : '✗ '}</span>{ok ? okText : badText}
		</span>
	);
}

function Issue({ text }: { text: string }) {
	return text === '' ? <Check ok badText="" /> : <Check ok={false} badText={text} />;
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

function StepTable<T>({ step, caption, headers, row }: {
	step: ApiState<ListResponse<T>>,
	caption: string,
	headers: string[],
	row: (item: T) => ReactNode,
}) {
	const captionId = useId();

	if (step.error) {
		return <p className="error">{step.error}</p>;
	}

	if (step.data && step.data.response.length === 0) {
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
					{step.data?.response.map((item, key) => <tr key={key}>{row(item)}</tr>)}
				</tbody>
			</table>
		</div>
	);
}

function FileStep({ step, name }: { step: ApiState<FileResponse>, name: string }) {
	if (step.error) {
		return <p className="error">{step.error}</p>;
	}

	const file = step.data?.response;

	if (!file) {
		return null;
	}

	if (!file.found) {
		return <p><Check ok={false} badText={`${name} was not found${file.status ? ` (the server answered with error ${file.status})` : ''}.`} /></p>;
	}

	return (
		<>
			<p>
				{file.valid === false
					? <Check ok={false} badText={`${name} was found, but it is not valid XML.`} />
					: <Check ok okText={`${name} was found.`} badText="" />}
			</p>
			{file.content === '' ? <p>The file is empty.</p> : <pre tabIndex={0} aria-label={`Contents of ${name}`}>{file.content}</pre>}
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

function count(step: ApiState<ListResponse<unknown>>): string {
	return step.data ? ` (${step.data.count})` : '';
}

export default function Scan() {
	const { scan_uuid } = useParams();
	const base = '/api/v1/tools/scans/' + encodeURIComponent(scan_uuid ?? '');

	const scan = useApi<ScanResponse>(base);
	// Steps start only once the scan is known to exist.
	const stepBase = scan.data ? base : null;
	const step = (name: string) => (stepBase === null ? null : `${stepBase}/${name}`);

	const links = useApi<ListResponse<StepLink>>(step('step_links'));
	const images = useApi<ListResponse<StepImage>>(step('step_images'));
	const headings = useApi<ListResponse<StepHeading>>(step('step_headings'));
	const meta = useApi<ListResponse<StepMeta>>(step('step_meta'));
	const robots = useApi<FileResponse>(step('step_robots'));
	const sitemap = useApi<FileResponse>(step('step_sitemap'));
	const others = useApi<ListResponse<StepOther>>(step('step_others'));
	const structuredData = useApi<ListResponse<StepStructuredData>>(step('step_structured_data'));

	const isLoading = [scan, links, images, headings, meta, robots, sitemap, others, structuredData].some((state) => state.loading);
	const title = scan.data ? `Scan of ${scan.data.scan.url}` : 'Scan';
	const status = scan.error ? scan.error : scan.data ? 'Scan results loaded.' : '';

	return (
		<Layout page="scan" title={title} status={status} isLoading={isLoading}>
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

						<Tabs>
							<TabList aria-label="Scan results">
								<Tab>Links{count(links)}</Tab>
								<Tab>Images{count(images)}</Tab>
								<Tab>Headings{count(headings)}</Tab>
								<Tab>Meta tags{count(meta)}</Tab>
								<Tab>robots.txt</Tab>
								<Tab>Sitemap</Tab>
								<Tab>Canonical and languages{count(others)}</Tab>
								<Tab>Structured data{count(structuredData)}</Tab>
							</TabList>

							<TabPanel>
								<PanelIntro title="Links">
									Every link on the page. A link should have a title: a short text that describes where the link goes.
								</PanelIntro>
								<StepTable step={links} caption="Links on the page" headers={['Address', 'Link text', 'Title', 'Check', 'Target', 'Rel', 'Class', 'ID']} row={(link) => (
									<>
										<td><ExternalLink href={link.href} nofollow /></td>
										<td>{link.image !== '' ? <ImageLink url={link.image} label={`Image inside the link to ${link.href}`} /> : link.internal_text}</td>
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
								</PanelIntro>
								<StepTable step={images} caption="Images on the page" headers={['Image', 'Alternative text', 'Check', 'Lazy source', 'Title', 'Height', 'Width', 'Class', 'ID']} row={(image) => (
									<>
										<td><ImageLink url={image.image} label={image.alt !== '' ? image.alt : `Image at ${image.image}`} /></td>
										<td>{image.alt}</td>
										<td><Issue text={image.error_title} /></td>
										<td>{image.data_src}</td>
										<td>{image.title}</td>
										<td>{image.height}</td>
										<td>{image.width}</td>
										<td>{image.class}</td>
										<td>{image.id}</td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<PanelIntro title="Headings">
									The headings of the page (levels H1 to H6), in the order they appear. A page should usually have one H1, the main title.
								</PanelIntro>
								<StepTable step={headings} caption="Headings on the page" headers={['Level', 'Text', 'Class', 'ID']} row={(heading) => (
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
								<StepTable step={meta} caption="Meta tags on the page" headers={['Type', 'Name', 'Content', 'Check']} row={(item) => (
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
								<FileStep step={robots} name="robots.txt" />
							</TabPanel>

							<TabPanel>
								<PanelIntro title="Sitemap">
									sitemap.xml is a file that lists the pages a site wants search engines to find.
								</PanelIntro>
								<FileStep step={sitemap} name="sitemap.xml" />
							</TabPanel>

							<TabPanel>
								<PanelIntro title="Canonical and languages">
									The canonical address is the main address of this page, used when the same page can be reached at several addresses.
									Hreflang links point to versions of the page in other languages.
								</PanelIntro>
								<StepTable step={others} caption="Canonical and language links" headers={['Type', 'Address', 'Check']} row={(other) => (
									<>
										<td>{other.type}</td>
										<td>{other.value}</td>
										<td>
											{other.color === 'green' && <Check ok okText="Matches the scanned address" badText="" />}
											{other.color === 'red' && <Check ok={false} badText="Does not match the scanned address" />}
										</td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<PanelIntro title="Structured data">
									Structured data describes the content of the page to search engines in a fixed format (JSON-LD or Microdata), using types from schema.org.
								</PanelIntro>
								<StepTable step={structuredData} caption="Structured data on the page" headers={['Format', 'Schema types', 'Check', 'Value']} row={(item) => (
									<>
										<td>{item.type}</td>
										<td>{item.schema.join(', ')}</td>
										<td><Check ok={item.valid} okText="Valid" badText="Invalid JSON" /></td>
										<td><pre>{typeof item.value === 'string' ? item.value : JSON.stringify(item.value, null, 2)}</pre></td>
									</>
								)} />
							</TabPanel>
						</Tabs>
					</>
				)}
			</div>
		</Layout>
	);
}
