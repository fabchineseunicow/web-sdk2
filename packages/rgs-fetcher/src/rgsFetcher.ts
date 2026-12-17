import type { paths } from './schema';
import { fetcher } from 'utils-fetcher';

const rgsHost = (rgsUrl: string) => rgsUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');

const parseRgsResponse = async <T>(response: Response): Promise<T> => {
	if (response.status !== 200) console.error('error', response);
	const text = await response.text();
	if (!text) {
		return { error: { status: response.status, message: 'Empty RGS response' } } as T;
	}
	try {
		return JSON.parse(text) as T;
	} catch {
		return { error: { status: response.status, message: 'Invalid RGS JSON' } } as T;
	}
};

export const rgsFetcher = {
	post: async function post<
		T extends keyof paths,
		TResponse = paths[T]['post']['responses'][200]['content']['application/json'],
	>(options: {
		url: T;
		rgsUrl: string;
		variables?: paths[T]['post']['requestBody']['content']['application/json'];
	}): Promise<TResponse> {
		const response = await fetcher({
			method: 'POST',
			variables: options.variables,
			endpoint: `https://${rgsHost(options.rgsUrl)}${options.url}`,
		});

		return parseRgsResponse<TResponse>(response);
	},
	get: async function get<
		T extends keyof paths,
		TResponse = paths[T]['get']['responses'][200]['content']['application/json'],
	>(options: { url: T; rgsUrl: string }): Promise<TResponse> {
		const response = await fetcher({
			method: 'GET',
			endpoint: `https://${rgsHost(options.rgsUrl)}${options.url}`,
		});

		return parseRgsResponse<TResponse>(response);
	},
};
