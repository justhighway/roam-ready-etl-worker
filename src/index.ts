import { ETLServiceImpl } from './services/etl.service';
import { DataServiceImpl } from './services/data.service';
import { ETLController } from './controllers/etl.controller';
import { DataController } from './controllers/data.controller';
import { RequestRouter } from './routes/request.router';

export interface Env {
	ACTIVITIES_DATA: KVNamespace;
	API_BASE_URL: string;
}

export default {
	async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
		const etlService = new ETLServiceImpl(env.API_BASE_URL, env.ACTIVITIES_DATA);
		await etlService.executeETLJob();
	},

	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		// 의존성 주입
		const etlService = new ETLServiceImpl(env.API_BASE_URL, env.ACTIVITIES_DATA);
		const dataService = new DataServiceImpl(env.ACTIVITIES_DATA);

		const etlController = new ETLController(etlService);
		const dataController = new DataController(dataService);

		const router = new RequestRouter(etlController, dataController);

		return await router.route(request);
	},
} satisfies ExportedHandler<Env>;
