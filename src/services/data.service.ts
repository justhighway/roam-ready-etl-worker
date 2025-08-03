import { DetailedActivity, ProcessedData } from '../types';

export interface DataService {
	getProcessedData(): Promise<ProcessedData | null>;
	filterActivities(data: ProcessedData, filters: ActivityFilters): ProcessedData;
}

export interface ActivityFilters {
	keyword?: string;
	date?: string;
	address?: string;
}

export class DataServiceImpl implements DataService {
	constructor(private readonly kvStorage: KVNamespace) {}

	async getProcessedData(): Promise<ProcessedData | null> {
		const data = await this.kvStorage.get('processed_activities');
		if (!data) {
			return null;
		}
		return JSON.parse(data) as ProcessedData;
	}

	filterActivities(data: ProcessedData, filters: ActivityFilters): ProcessedData {
		let filteredActivities = data.activities;

		// 키워드 필터링 (title, description에서만 검색)
		if (filters.keyword) {
			const decodedKeyword = decodeURIComponent(filters.keyword);
			console.log('Searching for keyword:', decodedKeyword);

			filteredActivities = filteredActivities.filter((activity) => {
				const searchText = `${activity.title} ${activity.description}`.toLowerCase();
				const searchKeyword = decodedKeyword.toLowerCase();
				return searchText.includes(searchKeyword);
			});
		}

		// 날짜 필터링
		if (filters.date) {
			const searchDate = decodeURIComponent(filters.date);
			console.log('Searching for date:', searchDate);

			filteredActivities = filteredActivities.filter((activity) => {
				return activity.schedules.some((schedule) => schedule.date === searchDate);
			});
		}

		// 주소 필터링
		if (filters.address) {
			const searchAddress = decodeURIComponent(filters.address);
			console.log('Searching for address:', searchAddress);

			filteredActivities = filteredActivities.filter((activity) => {
				return activity.address.toLowerCase().includes(searchAddress.toLowerCase());
			});
		}

		return {
			...data,
			activities: filteredActivities,
			totalCount: filteredActivities.length,
		};
	}
}
