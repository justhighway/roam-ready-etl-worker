// src/types.ts
export interface Activity {
	id: number;
	userId: number;
	title: string;
	description: string;
	category: string;
	price: number;
	address: string;
	bannerImageUrl: string;
	rating: number;
	reviewCount: number;
	createdAt: string;
	updatedAt: string;
}

export interface Schedule {
	id: number;
	date: string;
	startTime: string;
	endTime: string;
}

export interface SubImage {
	id: number;
	imageUrl: string;
}

export interface DetailedActivity extends Activity {
	subImages: SubImage[];
	schedules: Schedule[];
}

export interface ActivitiesResponse {
	cursorId: number;
	totalCount: number;
	activities: Activity[];
}

export interface ProcessedData {
	lastUpdated: string;
	totalCount: number;
	activities: DetailedActivity[];
}
