import type { AccessLevel } from './auth';

export interface Employee {
	id: string;
	name: string;
	email: string;
	hourlyRate: number;
	accessLevel: AccessLevel;
	/** Only returned by the create endpoint — null on every other call. */
	inviteToken?: string | null;
}

export interface EmployeePayload {
	name: string;
	email: string;
	hourlyRate: number;
	accessLevel: AccessLevel;
}

/**
 * Create accepts an OPTIONAL password. When omitted, the response carries a
 * one-time `inviteToken` (use the invite link). When provided, the employee is
 * active immediately and `inviteToken` is null.
 */
export interface CreateEmployeePayload extends EmployeePayload {
	password?: string;
}

export interface EmployeeLoginType {
	email: string;
	password: string;
}

export interface AcceptInviteType {
	token: string;
	password: string;
}
