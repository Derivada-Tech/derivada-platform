import axios from 'axios';
import isPublicPage from '@/lib/utils/is-public-page';
import type { AuthContext } from '@/lib/types/auth';
import type { TokenResponse } from '@/lib/types/user';
import { API_ROUTES } from './routes';

const ACCESS_TOKEN_KEY = 'userToken';
const REFRESH_TOKEN_KEY = 'userRefreshToken';
const CONTEXT_KEY = 'authContext';

const getBaseURL = () => {
	const envUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
	if (typeof window !== 'undefined' && window.location.hostname !== 'localhost') {
		return envUrl.replace('localhost', window.location.hostname);
	}
	return envUrl;
};

const api = axios.create({
	baseURL: getBaseURL(),
	withCredentials: false,
	timeout: 960000,
});

/* -------------------------------------------------------------------------- */
/* Storage helpers                                                            */
/* -------------------------------------------------------------------------- */

export const storageToken = (token: string) => {
	if (typeof window === 'undefined') return;
	localStorage.setItem(ACCESS_TOKEN_KEY, token);
};

export const storageRefreshToken = (token: string) => {
	if (typeof window === 'undefined') return;
	localStorage.setItem(REFRESH_TOKEN_KEY, token);
};

export const storageContext = (context: AuthContext) => {
	if (typeof window === 'undefined') return;
	localStorage.setItem(CONTEXT_KEY, context);
};

export const getToken = () => {
	if (typeof window === 'undefined') return null;
	return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const getRefreshToken = () => {
	if (typeof window === 'undefined') return null;
	return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const getContext = (): AuthContext | null => {
	if (typeof window === 'undefined') return null;
	const value = localStorage.getItem(CONTEXT_KEY);
	return value === 'employee' || value === 'user' ? value : null;
};

export const removeToken = () => {
	if (typeof window === 'undefined') return;
	localStorage.removeItem(ACCESS_TOKEN_KEY);
};

export const clearTokens = () => {
	if (typeof window === 'undefined') return;
	localStorage.removeItem(ACCESS_TOKEN_KEY);
	localStorage.removeItem(REFRESH_TOKEN_KEY);
	localStorage.removeItem(CONTEXT_KEY);
};

/* -------------------------------------------------------------------------- */
/* Refresh / session teardown                                                 */
/* -------------------------------------------------------------------------- */

// Endpoints that drive the auth flow themselves: a 401 from these means "bad
// credentials / expired invite", not "token expired". They must NOT trigger a
// refresh attempt or a redirect — the calling page handles the error.
const AUTH_FLOW_URLS = [
	API_ROUTES.LOGIN,
	API_ROUTES.REGISTER,
	API_ROUTES.REFRESH,
	API_ROUTES.EMPLOYEE_LOGIN,
	API_ROUTES.EMPLOYEE_ACCEPT_INVITE,
	API_ROUTES.EMPLOYEE_REFRESH,
];

const isAuthFlowUrl = (url?: string) =>
	Boolean(url) && AUTH_FLOW_URLS.some((path) => url!.includes(path));

const loginPathFor = (context: AuthContext | null) =>
	context === 'employee' ? '/employee/login' : '/login';

// Single-flight: concurrent 401s share one refresh round-trip.
let refreshPromise: Promise<TokenResponse> | null = null;

const performRefresh = async (): Promise<TokenResponse> => {
	const accessToken = getToken();
	const refreshToken = getRefreshToken();
	const context = getContext();

	if (!refreshToken) throw new Error('Missing refresh token');

	const path =
		context === 'employee' ? API_ROUTES.EMPLOYEE_REFRESH : API_ROUTES.REFRESH;

	// Bare axios call (not `api`) so the interceptor can't recurse.
	const { data } = await axios.post<TokenResponse>(`${getBaseURL()}${path}`, {
		accessToken,
		refreshToken,
	});

	storageToken(data.accessToken);
	storageRefreshToken(data.refreshToken);
	return data;
};

const runRefresh = (): Promise<TokenResponse> => {
	if (!refreshPromise) {
		refreshPromise = performRefresh().finally(() => {
			refreshPromise = null;
		});
	}
	return refreshPromise;
};

const endSession = () => {
	const context = getContext();
	clearTokens();
	if (typeof window !== 'undefined' && !isPublicPage(window.location.pathname)) {
		window.location.replace(loginPathFor(context));
	}
};

/* -------------------------------------------------------------------------- */
/* Interceptors                                                               */
/* -------------------------------------------------------------------------- */

api.interceptors.request.use((config) => {
	const token = getToken();
	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

api.interceptors.response.use(
	(response) => response,
	async (error) => {
		const original = error?.config ?? {};
		const status = error?.response?.status;

		// Not an auth problem, or the auth flow itself failed: let the caller decide.
		if (status !== 401 || isAuthFlowUrl(original.url)) {
			throw error.response || error;
		}

		// Protected call returned 401: transparently refresh once and retry.
		if (!original._retry && getRefreshToken()) {
			original._retry = true;
			try {
				const tokens = await runRefresh();
				original.headers = {
					...(original.headers ?? {}),
					Authorization: `Bearer ${tokens.accessToken}`,
				};
				return await api(original);
			} catch {
				// fall through to teardown below
			}
		}

		endSession();
		throw error.response || error;
	},
);

export default api;
