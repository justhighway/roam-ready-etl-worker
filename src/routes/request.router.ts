import { ETLController } from '../controllers/etl.controller';
import { DataController } from '../controllers/data.controller';
import { ResponseUtil } from '../utils/response.util';

export class RequestRouter {
	constructor(private readonly etlController: ETLController, private readonly dataController: DataController) {}

	async route(request: Request): Promise<Response> {
		const url = new URL(request.url);

		// OPTIONS 요청 처리 (CORS preflight)
		if (request.method === 'OPTIONS') {
			return ResponseUtil.createCORSResponse();
		}

		// 수동 실행을 위한 엔드포인트
		if (request.method === 'POST' && url.pathname === '/trigger') {
			return await this.etlController.handleManualTrigger();
		}

		// 데이터 조회 엔드포인트
		if (url.pathname === '/data') {
			const filters = {
				keyword: url.searchParams.get('keyword') || undefined,
				date: url.searchParams.get('date') || undefined,
				address: url.searchParams.get('address') || undefined,
			};

			return await this.dataController.handleDataRequest(filters);
		}

		return new Response('ETL Worker is running', { status: 200 });
	}
}
