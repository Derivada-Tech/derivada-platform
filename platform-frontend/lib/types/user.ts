export interface User {
	id: string;
	name: string;
	email: string;
	phone?: string | null;
	role: string;
	hourlyRate?: number;
	deletedAtUtc?: string | null;
	createdAtUtc?: string;
	updatedAtUtc?: string;
}

export interface UserPayload {
	name: string;
	email: string;
	phone: string;
	password: string;
	role: string;
	hourlyRate: number;
}

export interface UpdateUserPayload {
	name: string;
	email: string;
	phone: string;
	hourlyRate: number;
}

export interface LoginType {
	email: string;
	password: string;
}

export interface SignupType {
	name: string;
	email: string;
	phone: string;
	password: string;
}

export interface TokenResponse {
	accessToken: string;
	refreshToken: string;
}
