import { type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';

import Layout from '../components/Layout';
import { isHttpUrl } from '../lib/axios';
import { type ApiState, useApi } from '../lib/useApi';
import '../sass/tabs.scss'
import '../sass/table.scss'

// All scanned-page values are rendered as text by React (never as HTML):
// they come from third-party sites and must be treated as untrusted.

interface ScanResponse {
	scan: { url: string, created_at: string },
}

interface ListResponse<T> {
	count: number,
	response: T[],
}

interface FileResponse {
	response: { found: boolean, status: number | null, valid?: boolean, content: string },
}

interface StepLink {
	error_class: string,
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
	error_class: string,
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

function ExternalLink({ url, children }: { url: string, children?: ReactNode }) {
	if (!isHttpUrl(url)) {
		return <>{children ?? url}</>;
	}

	return <a href={url} target="_blank" rel="noopener noreferrer nofollow" title="Open in a new tab">{children ?? url}</a>;
}

function StepTable<T>({ step, headers, row, rowProps }: {
	step: ApiState<ListResponse<T>>,
	headers: string[],
	row: (item: T) => ReactNode,
	rowProps?: (item: T) => { className?: string, title?: string },
}) {
	if (step.error) {
		return <p className="error">{step.error}</p>;
	}

	return (
		<table className="table">
			<thead>
				<tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr>
			</thead>
			<tbody>
				{step.data?.response.map((item, key) => <tr key={key} {...rowProps?.(item)}>{row(item)}</tr>)}
			</tbody>
		</table>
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
		return <p>{name} not found{file.status ? ` (error ${file.status})` : ''}</p>;
	}

	return (
		<>
			{file.valid === false && <p className="error">{name} is not valid XML</p>}
			{file.content === '' ? <p>Empty {name}</p> : <pre>{file.content}</pre>}
		</>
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

	return (
		<Layout page="scan" isLoading={isLoading}>
			<div className="main__content">
				{scan.error && <p className="error">{scan.error}</p>}

				{scan.data && (
					<>
						<h1>
							Scan of {scan.data.scan.url} done on{' '}
							<time dateTime={scan.data.scan.created_at}>{new Date(scan.data.scan.created_at).toLocaleString()}</time>
						</h1>
						<br />

						<Tabs>
							<TabList>
								<Tab>Links{count(links)}</Tab>
								<Tab>Images{count(images)}</Tab>
								<Tab>Headings{count(headings)}</Tab>
								<Tab>Meta{count(meta)}</Tab>
								<Tab>Robots</Tab>
								<Tab>Sitemap</Tab>
								<Tab>Others{count(others)}</Tab>
								<Tab>Structured Data{count(structuredData)}</Tab>
							</TabList>

							<TabPanel>
								<StepTable step={links} headers={['Href', 'Internal text', 'Title', 'Target', 'Rel', 'Class', 'ID']} rowProps={(link) => ({ className: link.error_class, title: link.title })} row={(link) => (
									<>
										<td style={{ wordWrap: 'break-word', maxWidth: '400px' }}><ExternalLink url={link.href} /></td>
										<td>
											{link.image !== ''
												? <ExternalLink url={link.image}>{isHttpUrl(link.image) && <img src={link.image} alt="" loading="lazy" referrerPolicy="no-referrer" style={{ maxWidth: '200px' }} />}</ExternalLink>
												: link.internal_text}
										</td>
										<td>{link.title_attribute}</td>
										<td>{link.target}</td>
										<td>{link.rel}</td>
										<td>{link.class}</td>
										<td>{link.id}</td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<StepTable step={images} headers={['Image', 'Data Src', 'Alt', 'Title', 'Height', 'Width', 'Class', 'ID']} rowProps={(image) => ({ className: image.error_class, title: image.error_title })} row={(image) => (
									<>
										<td style={{ maxWidth: '300px' }}>
											<ExternalLink url={image.image}>{isHttpUrl(image.image) && <img src={image.image} alt="" loading="lazy" referrerPolicy="no-referrer" />}</ExternalLink>
										</td>
										<td>{image.data_src}</td>
										<td>{image.alt}</td>
										<td>{image.title}</td>
										<td>{image.height}</td>
										<td>{image.width}</td>
										<td>{image.class}</td>
										<td>{image.id}</td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<StepTable step={headings} headers={['Type', 'Content', 'Class', 'ID']} row={(heading) => (
									<>
										<td>{heading.type}</td>
										<td>{heading.text}</td>
										<td>{heading.class}</td>
										<td>{heading.id}</td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<StepTable step={meta} headers={['Type', 'Label', 'Content']} row={(item) => (
									<>
										<td>{item.type}</td>
										<td>{item.label}</td>
										<td><span style={{ color: item.color }}>{item.content}</span></td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<FileStep step={robots} name="robots.txt" />
							</TabPanel>

							<TabPanel>
								<FileStep step={sitemap} name="sitemap.xml" />
							</TabPanel>

							<TabPanel>
								<StepTable step={others} headers={['Type', 'Value']} row={(other) => (
									<>
										<td>{other.type}</td>
										<td><span style={{ color: other.color }}>{other.value}</span></td>
									</>
								)} />
							</TabPanel>

							<TabPanel>
								<StepTable step={structuredData} headers={['Type', 'Schema', 'Value']} row={(item) => (
									<>
										<td><span style={{ color: item.valid ? 'green' : 'red' }}>{item.type}</span></td>
										<td>{item.schema.join(', ')}</td>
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
