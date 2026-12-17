export const fetcher = (options: {
	fetch?: typeof fetch;
	method: 'POST' | 'GET';
	endpoint: string;
	variables?: object;
}) => {
	const { method, endpoint, variables } = options;

	return (options.fetch ?? fetch)(endpoint, {
		method,
		...(method === 'GET'
			? {}
			: {
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify(variables),
				}),
	});
};
