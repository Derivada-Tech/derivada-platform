import api from '../api';
import { API_ROUTES } from '../api/routes';
import type { Service, ServicePayload, ServiceStatusPayload } from '../types/service';
import type { WorkPayload } from '../types/work';

export const getServices = () =>
	api.get<Service[]>(API_ROUTES.GET_SERVICES).then((res) => res.data);

export const getServiceById = (id: string) =>
	api.get<Service>(API_ROUTES.GET_SERVICE_BY_ID(id)).then((res) => res.data);

export const createService = (data: ServicePayload) =>
	api.post<Service>(API_ROUTES.CREATE_SERVICE, data).then((res) => res.data);

export const updateService = (id: string, data: ServicePayload) =>
	api.put<Service>(API_ROUTES.UPDATE_SERVICE(id), data).then((res) => res.data);

export const updateServiceStatus = (id: string, data: ServiceStatusPayload) =>
	api.patch<Service>(API_ROUTES.UPDATE_SERVICE_STATUS(id), data).then((res) => res.data);

export const deleteService = (id: string) =>
	api.delete(API_ROUTES.DELETE_SERVICE(id)).then((res) => res.data);

export const createWorkForService = (id: string, data: WorkPayload) =>
	api.post<Service>(API_ROUTES.CREATE_SERVICE_WORK(id), data).then((res) => res.data);

export const deleteWorkFromService = (serviceId: string, workId: string) =>
	api
		.delete(API_ROUTES.DELETE_SERVICE_WORK(serviceId, workId))
		.then((res) => res.data);
