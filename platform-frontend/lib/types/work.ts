export interface MaterialWork {
	id: string;
	name: string;
	description: string;
	unit: string;
	unitValue: number;
	quantity: number;
}

export interface MaterialSearchResult {
	id: string;
	name: string;
	unitValue: number;
	unit: string;
	quantity: number;
}

export interface ExtraCostWork {
	id: string;
	description: string;
	value: number;
}

export interface EmployeeWorkAllocation {
	id: string;
	employeeId: string;
	estimatedHours: number;
	hourlyRate: number;
}

export interface Work {
	id: string;
	name: string;
	description: string;
	materials: MaterialWork[];
	extraCosts: ExtraCostWork[];
	allocations: EmployeeWorkAllocation[];
}

export interface WorkPayload {
	name: string;
	description: string;
}

export interface UpdateWorkPayload {
	name: string;
	description: string;
}

export interface AddMaterialPayload {
	name: string;
	description: string;
	unit: string;
	unitValue: number;
	quantity: number;
}

export interface UpdateMaterialPayload {
	name: string;
	description: string;
	unit: string;
	unitValue: number;
	quantity: number;
}

export interface AddExtraCostPayload {
	description: string;
	value: number;
}

export interface UpdateExtraCostPayload {
	description: string;
	value: number;
}

export interface AllocateEmployeePayload {
	employeeId: string;
	estimatedHours: number;
	hourlyRate: number;
}

export interface UpdateEmployeeAllocationPayload {
	employeeId: string;
	estimatedHours: number;
	hourlyRate: number;
}
