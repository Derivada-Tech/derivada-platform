import type { Customer } from './customer';
import type { Work } from './work';

export type ServiceStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface Service {
	id: string;
	name: string;
	description: string;
	status: ServiceStatus;
	customerId?: string | null;
	customer?: Customer | null;
	works: Work[];
}

export interface ServicePayload {
	name: string;
	description: string;
	status?: ServiceStatus;
	customerId?: string | null;
}

export interface ServiceStatusPayload {
	status: ServiceStatus;
}
