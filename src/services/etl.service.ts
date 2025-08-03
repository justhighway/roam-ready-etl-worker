import { DetailedActivity, ProcessedData } from '../types';

export interface ETLService {
	executeETLJob(): Promise<void>;
}

export class ETLServiceImpl implements ETLService {
	constructor(private readonly apiBaseUrl: string, private readonly kvStorage: KVNamespace) {}

	async executeETLJob(): Promise<void> {
		console.log('ETL job started at:', new Date().toISOString());

		try {
			// 1. 모든 액티비티 목록 가져오기
			const activities = await this.fetchAllActivities();

			// 2. 각 액티비티의 상세 정보 가져오기
			const detailedActivities = await this.fetchDetailedActivities(activities);

			// 3. 데이터 가공 및 저장
			const processedData: ProcessedData = {
				lastUpdated: new Date().toISOString(),
				totalCount: detailedActivities.length,
				activities: detailedActivities,
			};

			// 4. KV Storage에 저장
			await this.kvStorage.put('processed_activities', JSON.stringify(processedData));

			console.log('ETL job completed successfully');
		} catch (error) {
			console.error('ETL job failed:', error);
			throw error;
		}
	}

	private async fetchAllActivities() {
		console.log('Fetching activities from:', this.apiBaseUrl);

		const params = new URLSearchParams({
			method: 'offset',
			page: '1',
			size: '1000',
		});

		const response = await fetch(`${this.apiBaseUrl}/activities?${params.toString()}`);
		console.log('Full URL:', `${this.apiBaseUrl}/activities?${params.toString()}`);
		console.log('Response status:', response.status);
		console.log('Response headers:', Object.fromEntries(response.headers.entries()));

		if (!response.ok) {
			const errorText = await response.text();
			console.error('API Error Response:', errorText);
			throw new Error(`Failed to fetch activities: ${response.statusText} - ${errorText}`);
		}

		const data = (await response.json()) as any;
		console.log('Activities fetched successfully, count:', data.activities?.length || 0);
		return data;
	}

	private async fetchDetailedActivities(activitiesResponse: any): Promise<DetailedActivity[]> {
		const activities = activitiesResponse.activities || [];
		console.log('Fetching detailed info for', activities.length, 'activities');

		// 병렬로 상세 정보 가져오기 (성능 최적화)
		const promises = activities.map(async (activity: any) => {
			try {
				console.log('Fetching details for activity ID:', activity.id);
				const response = await fetch(`${this.apiBaseUrl}/activities/${activity.id}`);
				if (response.ok) {
					const detailedActivity = await response.json();
					console.log('Successfully fetched activity:', activity.id);
					return detailedActivity;
				} else {
					console.error(`Failed to fetch activity ${activity.id}, status:`, response.status);
				}
			} catch (error) {
				console.error(`Failed to fetch activity ${activity.id}:`, error);
			}
			return null;
		});

		const results = await Promise.all(promises);
		const validResults = results.filter(Boolean);
		console.log('Successfully fetched detailed info for', validResults.length, 'activities');
		return validResults;
	}
}
