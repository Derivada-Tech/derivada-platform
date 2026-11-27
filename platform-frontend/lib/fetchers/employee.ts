import api, { storageContext, storageRefreshToken, storageToken } from '../api';
import { API_ROUTES } from '../api/routes';
import type {
	AcceptInviteType,
	CreateEmployeePayload,
	Employee,
	EmployeeLoginType,
	EmployeePayload,
} from '../types/employee';
import type { TokenResponse } from '../types/user';

/* -------------------------------------------------------------------------- */
/* Employee auth                                                              */
/* -------------------------------------------------------------------------- */

export const employeeLogin = (data: EmployeeLoginType) =>
	api.post<TokenResponse>(API_ROUTES.EMPLOYEE_LOGIN, data).then((res) => {
		const { accessToken, refreshToken } = res.data;

		if (accessToken) storageToken(accessToken);
		if (refreshToken) storageRefreshToken(refreshToken);
		storageContext('employee');

		return res.data;
	});

export const acceptInvite = (data: AcceptInviteType) =>
	api
		.post(API_ROUTES.EMPLOYEE_ACCEPT_INVITE, data)
		.then((res) => res.data);

/* -------------------------------------------------------------------------- */
/* Employee management (employer / user token)                               */
/* -------------------------------------------------------------------------- */

export const getEmployees = () =>
	api.get<Employee[]>(API_ROUTES.GET_EMPLOYEES).then((res) => res.data);

export const getEmployeeById = (id: string) =>
	api.get<Employee>(API_ROUTES.GET_EMPLOYEE_BY_ID(id)).then((res) => res.data);

export const createEmployee = (data: CreateEmployeePayload) =>
	api.post<Employee>(API_ROUTES.CREATE_EMPLOYEE, data).then((res) => res.data);

export const updateEmployee = (id: string, data: EmployeePayload) =>
	api.put<Employee>(API_ROUTES.UPDATE_EMPLOYEE(id), data).then((res) => res.data);

export const deleteEmployee = (id: string) =>
	api.delete(API_ROUTES.DELETE_EMPLOYEE(id)).then((res) => res.data);
