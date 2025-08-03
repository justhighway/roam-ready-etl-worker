import { DataService, ActivityFilters } from '../services/data.service';
import { ResponseUtil } from '../utils/response.util';

export class DataController {
	constructor(private readonly dataService: DataService) {}

	async handleDataRequest(filters: ActivityFilters): Promise<Response> {
		const data = await this.dataService.getProcessedData();

		if (!data) {
			return ResponseUtil.createErrorResponse('No data available', 404);
		}

		const filteredData = this.dataService.filterActivities(data, filters);
		return ResponseUtil.createJSONResponse(filteredData);
	}
}
