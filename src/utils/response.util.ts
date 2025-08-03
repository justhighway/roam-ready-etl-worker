export class ResponseUtil {
	static createCORSResponse(body: string | null = null, status: number = 200): Response {
		const headers: Record<string, string> = {
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type',
		};

		if (body) {
			headers['Content-Type'] = 'application/json';
		}

		return new Response(body, {
			status,
			headers,
		});
	}

	static createJSONResponse(data: any, status: number = 200): Response {
		return new Response(JSON.stringify(data), {
			status,
			headers: {
				'Content-Type': 'application/json',
				'Access-Control-Allow-Origin': '*',
				'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
				'Access-Control-Allow-Headers': 'Content-Type',
			},
		});
	}

	static createErrorResponse(message: string, status: number = 500): Response {
		return this.createJSONResponse({ error: message }, status);
	}
}
