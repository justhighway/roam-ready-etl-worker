import { ETLService } from '../services/etl.service';
import { ResponseUtil } from '../utils/response.util';

export class ETLController {
	constructor(private readonly etlService: ETLService) {}

	async handleManualTrigger(): Promise<Response> {
		console.log('ETL job started manually at:', new Date().toISOString());

		try {
			await this.etlService.executeETLJob();
			return new Response('ETL job triggered manually and completed', { status: 200 });
		} catch (error) {
			console.error('ETL job failed:', error);
			return ResponseUtil.createErrorResponse('ETL job failed', 500);
		}
	}
}
