export type AuthContext = 'user' | 'employee';

export type AccessLevel = 'Read' | 'Write' | 'Execute';

export interface AuthSession {
	id: string;
	name: string;
	email: string;
	ctx: AuthContext;
	access: AccessLevel;
	tenantId?: string;
}
