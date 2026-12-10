export interface ApiConfig {
	baseUrl: string;
	apiKey: string;
}

let dynamicPrivateEnv: Record<string, string | undefined> = {};

try {
	const mod = await import('$env/dynamic/private');
	dynamicPrivateEnv = mod.env || {};
} catch {
	// Running in standalone test runner or non-SvelteKit environment
}

/**
 * Resolves API configuration from an explicit environment dictionary.
 */
export function resolveApiConfig(env: Record<string, string | undefined>): ApiConfig {
	let baseUrl = '';
	try {
		const url = new URL(env.API_BASE_URL || '');
		const isLoopback =
			url.protocol === 'http:' &&
			['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) &&
			!url.username &&
			!url.password &&
			!url.search &&
			!url.hash;
		const isApprovedProductionApi =
			env.VERCEL_ENV === 'production' &&
			url.origin === 'https://api.cryptosharia.id' &&
			url.pathname === '/' &&
			!url.username &&
			!url.password &&
			!url.search &&
			!url.hash;

		// Match the private Docker alias to the declared VPS environment.
		const vpsHostname =
			env.VPS_ENV === 'production' ? 'cs-api-production' :
			env.VPS_ENV === 'staging' ? 'cryptosharia_api_staging' : undefined;
		const isApprovedVpsApi =
			url.protocol === 'http:' &&
			url.hostname === vpsHostname &&
			url.port === '3000' &&
			url.pathname === '/' &&
			!url.username &&
			!url.password &&
			!url.search &&
			!url.hash;

		if (isLoopback || isApprovedProductionApi || isApprovedVpsApi) {
			baseUrl = url.href.replace(/\/+$/, '');
		}
	} catch {
		/* Missing or malformed configuration stays unavailable. */
	}
	const apiKey = env.API_KEY || '';
	return { baseUrl, apiKey };
}

/**
 * Retrieves server-side private configuration for CryptoSharia API v2.
 * Never exposed to browser bundles or client responses.
 */
export function getApiConfig(): ApiConfig {
	return resolveApiConfig({ ...dynamicPrivateEnv, ...process.env });
}
