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

		const detailedActivities: DetailedActivity[] = [];

		// 순차적으로 처리하여 안정성 확보 (병렬 처리 대신)
		for (const activity of activities) {
			try {
				console.log('Fetching details for activity ID:', activity.id);
				const response = await fetch(`${this.apiBaseUrl}/activities/${activity.id}`, {
					headers: {
						Accept: 'application/json',
					},
				});

				if (response.ok) {
					const detailedActivity = await response.json();
					console.log('Successfully fetched activity:', activity.id);
					detailedActivities.push(detailedActivity);
				} else {
					console.error(`Failed to fetch activity ${activity.id}, status:`, response.status);
					// 기본 정보라도 포함시키기
					const fallbackActivity: DetailedActivity = {
						id: activity.id,
						userId: activity.userId,
						title: activity.title,
						description: activity.description,
						category: activity.category,
						price: activity.price,
						address: activity.address,
						bannerImageUrl: activity.bannerImageUrl,
						rating: activity.rating,
						reviewCount: activity.reviewCount,
						createdAt: activity.createdAt,
						updatedAt: activity.updatedAt,
						subImages: [],
						schedules: [],
					};
					detailedActivities.push(fallbackActivity);
				}
			} catch (error) {
				console.error(`Failed to fetch activity ${activity.id}:`, error);
				// 에러가 발생해도 기본 정보라도 포함시키기
				const fallbackActivity: DetailedActivity = {
					id: activity.id,
					userId: activity.userId,
					title: activity.title,
					description: activity.description,
					category: activity.category,
					price: activity.price,
					address: activity.address,
					bannerImageUrl: activity.bannerImageUrl,
					rating: activity.rating,
					reviewCount: activity.reviewCount,
					createdAt: activity.createdAt,
					updatedAt: activity.updatedAt,
					subImages: [],
					schedules: [],
				};
				detailedActivities.push(fallbackActivity);
			}

			// 요청 간 간격을 두어 서버 부하 방지
			await new Promise((resolve) => setTimeout(resolve, 100));
		}

		console.log('Successfully fetched detailed info for', detailedActivities.length, 'activities');
		return detailedActivities;
	}
}
