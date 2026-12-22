// Must match the keys of PageFetcher::USER_AGENTS in the API.
export const USER_AGENTS = [
    { value: 'default', label: 'This scanner (default)' },
    { value: 'googlebot_smartphone', label: 'Googlebot, smartphone' },
    { value: 'googlebot_desktop', label: 'Googlebot, desktop' },
    { value: 'mobile', label: 'Mobile browser (iPhone)' },
    { value: 'desktop', label: 'Desktop browser (Chrome on Windows)' },
] as const;

export function userAgentLabel(value: string): string {
    return USER_AGENTS.find((agent) => agent.value === value)?.label ?? value;
}
