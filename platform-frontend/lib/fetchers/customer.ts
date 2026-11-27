import api from '../api';
import { API_ROUTES } from '../api/routes';
import type { Customer, CustomerPayload } from '../types/customer';

export const getCustomers = () =>
	api.get<Customer[]>(API_ROUTES.GET_CUSTOMERS).then((res) => res.data);

export const getCustomerById = (id: string) =>
	api.get<Customer>(API_ROUTES.GET_CUSTOMER_BY_ID(id)).then((res) => res.data);

export const createCustomer = (data: CustomerPayload) =>
	api.post<Customer>(API_ROUTES.CREATE_CUSTOMER, data).then((res) => res.data);

export const updateCustomer = (id: string, data: CustomerPayload) =>
	api
		.put<Customer>(API_ROUTES.UPDATE_CUSTOMER(id), data)
		.then((res) => res.data);

export const deleteCustomer = (id: string) =>
	api.delete(API_ROUTES.DELETE_CUSTOMER(id)).then((res) => res.data);
