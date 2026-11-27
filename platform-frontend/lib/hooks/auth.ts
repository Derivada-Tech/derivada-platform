'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { useMutation } from '@tanstack/react-query';
import { getToken } from '../api';
import { acceptInvite, employeeLogin } from '../fetchers/employee';
import { getSessionFromToken } from '../utils/jwt';
import type { AuthSession } from '../types/auth';

const subscribeToken = (callback: () => void) => {
	if (typeof window === 'undefined') return () => {};
	window.addEventListener('storage', callback);
	return () => window.removeEventListener('storage', callback);
};

/**
 * Reads the persisted access token and decodes the current session. Uses an
 * external-store read so it stays correct across tabs and avoids SSR/CSR
 * hydration mismatches (the server snapshot is always null).
 */
export const useSession = (): AuthSession | null => {
	const token = useSyncExternalStore(
		subscribeToken,
		getToken,
		() => null,
	);

	return useMemo(() => getSessionFromToken(token), [token]);
};

/**
 * True unless the session is a "Read"-only employee. Users (always "Execute")
 * and "Write"/"Execute" employees may mutate. Defaults to allowed until the
 * session resolves, so employer screens don't flash their controls.
 */
export const useCanWrite = (): boolean => {
	const session = useSession();
	return session?.access !== 'Read';
};

export const useEmployeeLogin = () =>
	useMutation({
		mutationFn: employeeLogin,
	});

export const useAcceptInvite = () =>
	useMutation({
		mutationFn: acceptInvite,
	});
