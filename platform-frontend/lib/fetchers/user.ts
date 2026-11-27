import api, {
	clearTokens,
	getContext,
	storageContext,
	storageRefreshToken,
	storageToken,
} from '../api';
import { API_ROUTES } from '../api/routes';
import {
	LoginType,
	SignupType,
	TokenResponse,
	UpdateUserPayload,
	User,
	UserPayload,
} from '../types/user';

export const login = (data: LoginType) => {
	return api.post<TokenResponse>(API_ROUTES.LOGIN, data).then((res) => {
		const { accessToken, refreshToken } = res.data;

		if (accessToken) storageToken(accessToken);
		if (refreshToken) storageRefreshToken(refreshToken);
		storageContext('user');

		return res.data;
	});
};

export const signup = (data: SignupType) => {
	return api.post(API_ROUTES.REGISTER, data).then((res) => res.data);
};

export const getUsers = () =>
	api.get<User[]>(API_ROUTES.GET_USERS).then((res) => res.data);

export const getUserById = (id: string) =>
	api.get<User>(API_ROUTES.GET_USER_BY_ID(id)).then((res) => res.data);

export const createUser = (data: UserPayload) =>
	api.post<User>(API_ROUTES.CREATE_USER, data).then((res) => res.data);

export const updateUser = (id: string, data: UpdateUserPayload) =>
	api.put<User>(API_ROUTES.UPDATE_USER(id), data).then((res) => res.data);

export const deleteUser = (id: string) =>
	api.delete(API_ROUTES.DELETE_USER(id)).then((res) => res.data);

export const logout = () => {
	// Logout endpoints differ by context — hit the one matching this session.
	const route =
		getContext() === 'employee'
			? API_ROUTES.EMPLOYEE_LOGOUT
			: API_ROUTES.LOGOUT;

	return api
		.post(route)
		.then(() => {
			clearTokens();
		})
		.catch(() => {
			clearTokens();
		});
};
