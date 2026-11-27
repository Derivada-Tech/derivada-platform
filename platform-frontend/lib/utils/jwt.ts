import { User } from '../types/user';
import type { AccessLevel, AuthContext, AuthSession } from '../types/auth';

interface JwtPayload {
	sub?: string;
	email?: string;
	DisplayName?: string;
	ctx?: string;
	access?: string;
	tenant_id?: string;
	'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'?: string;
	'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'?: string;
	'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'?: string;
	exp?: number;
}

const toAuthContext = (value?: string): AuthContext =>
	value === 'employee' ? 'employee' : 'user';

const toAccessLevel = (value?: string): AccessLevel =>
	value === 'Read' || value === 'Write' || value === 'Execute'
		? value
		: 'Execute';

const decodeJwt = (token: string): JwtPayload | null => {
	try {
		const [, payload] = token.split('.');
		if (!payload) return null;

		const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
		const padded = normalized.padEnd(
			normalized.length + ((4 - (normalized.length % 4)) % 4),
			'=',
		);
		const json =
			typeof atob === 'function'
				? atob(padded)
				: Buffer.from(padded, 'base64').toString('binary');

		return JSON.parse(
			decodeURIComponent(
				json
					.split('')
					.map((c) => '%' + c.charCodeAt(0).toString(16).padStart(2, '0'))
					.join(''),
			),
		);
	} catch {
		return null;
	}
};

export const getUserFromToken = (token: string | null): User | null => {
	if (!token) return null;
	const payload = decodeJwt(token);
	if (!payload) return null;

	const id =
		payload.sub ??
		payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ??
		'';
	const email =
		payload.email ??
		payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ??
		'';
	const name = payload.DisplayName ?? email;
	const role =
		payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
		'User';

	if (!id || !email) return null;

	return { id, name, email, role, hourlyRate: 0 };
};

export const getAuthContext = (token: string | null): AuthContext | null => {
	if (!token) return null;
	const payload = decodeJwt(token);
	if (!payload?.ctx) return null;
	return toAuthContext(payload.ctx);
};

export const getSessionFromToken = (token: string | null): AuthSession | null => {
	if (!token) return null;
	const payload = decodeJwt(token);
	if (!payload) return null;

	const id =
		payload.sub ??
		payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ??
		'';
	const email =
		payload.email ??
		payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] ??
		'';
	const name = payload.DisplayName ?? email;

	if (!id && !email) return null;

	return {
		id,
		name,
		email,
		ctx: toAuthContext(payload.ctx),
		access: toAccessLevel(payload.access),
		tenantId: payload.tenant_id,
	};
};

export const isTokenExpired = (token: string | null): boolean => {
	if (!token) return true;
	const payload = decodeJwt(token);
	if (!payload?.exp) return true;
	return payload.exp * 1000 < Date.now();
};
