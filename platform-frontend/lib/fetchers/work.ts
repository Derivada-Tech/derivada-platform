import api from '../api';
import { API_ROUTES } from '../api/routes';
import type {
	AddExtraCostPayload,
	AddMaterialPayload,
	AllocateEmployeePayload,
	EmployeeWorkAllocation,
	ExtraCostWork,
	MaterialSearchResult,
	MaterialWork,
	UpdateEmployeeAllocationPayload,
	UpdateExtraCostPayload,
	UpdateMaterialPayload,
	Work,
	WorkPayload,
} from '../types/work';

export const getWorks = () =>
	api.get<Work[]>(API_ROUTES.GET_WORKS).then((res) => res.data);

export const getWorkById = (id: string) =>
	api.get<Work>(API_ROUTES.GET_WORK_BY_ID(id)).then((res) => res.data);

export const createWork = (data: WorkPayload) =>
	api.post<Work>(API_ROUTES.CREATE_WORK, data).then((res) => res.data);

export const updateWork = (id: string, data: WorkPayload) =>
	api.put<Work>(API_ROUTES.UPDATE_WORK(id), data).then((res) => res.data);

export const deleteWork = (id: string) =>
	api.delete(API_ROUTES.DELETE_WORK(id)).then((res) => res.data);

type Loose = Record<string, unknown>;

const str = (...values: unknown[]) => {
	for (const value of values) {
		if (value != null) return String(value);
	}
	return '';
};

const num = (...values: unknown[]) => {
	for (const value of values) {
		if (value == null) continue;
		const parsed = Number(value);
		if (!Number.isNaN(parsed)) return parsed;
	}
	return 0;
};

const normalizeMaterialSearchResult = (raw: Loose): MaterialSearchResult => ({
	id: str(raw.id, raw.Id),
	name: str(raw.name, raw.Name),
	unitValue: num(raw.unitValue, raw.UnitValue),
	unit: str(raw.unit, raw.Unit),
	quantity: num(raw.quantity, raw.Quantity),
});

export const searchWorkMaterials = (query: string) =>
	api.get(API_ROUTES.SEARCH_WORK_MATERIALS(query)).then((res) => {
		const data = res.data;
		return Array.isArray(data)
			? data.map((item) => normalizeMaterialSearchResult(item as Loose))
			: [];
	});

export const addMaterialToWork = (workId: string, data: AddMaterialPayload) =>
	api
		.post<MaterialWork>(API_ROUTES.ADD_WORK_MATERIAL(workId), data)
		.then((res) => res.data);

export const deleteMaterialFromWork = (workId: string, materialId: string) =>
	api
		.delete(API_ROUTES.DELETE_WORK_MATERIAL(workId, materialId))
		.then((res) => res.data);

export const updateMaterialFromWork = (
	workId: string,
	materialId: string,
	data: UpdateMaterialPayload,
) =>
	api
		.put<MaterialWork>(API_ROUTES.UPDATE_WORK_MATERIAL(workId, materialId), data)
		.then((res) => res.data);

export const addExtraCostToWork = (workId: string, data: AddExtraCostPayload) =>
	api
		.post<ExtraCostWork>(API_ROUTES.ADD_WORK_EXTRA_COST(workId), data)
		.then((res) => res.data);

export const deleteExtraCostFromWork = (workId: string, extraCostId: string) =>
	api
		.delete(API_ROUTES.DELETE_WORK_EXTRA_COST(workId, extraCostId))
		.then((res) => res.data);

export const updateExtraCostFromWork = (
	workId: string,
	extraCostId: string,
	data: UpdateExtraCostPayload,
) =>
	api
		.put<ExtraCostWork>(
			API_ROUTES.UPDATE_WORK_EXTRA_COST(workId, extraCostId),
			data,
		)
		.then((res) => res.data);

export const allocateEmployeeToWork = (
	workId: string,
	data: AllocateEmployeePayload,
) =>
	api
		.post<EmployeeWorkAllocation>(API_ROUTES.ADD_WORK_EMPLOYEE(workId), data)
		.then((res) => res.data);

export const deallocateEmployeeFromWork = (workId: string, employeeId: string) =>
	api
		.delete(API_ROUTES.DELETE_WORK_EMPLOYEE(workId, employeeId))
		.then((res) => res.data);

export const updateEmployeeFromWork = (
	workId: string,
	allocationId: string,
	data: UpdateEmployeeAllocationPayload,
) =>
	api
		.put<EmployeeWorkAllocation>(
			API_ROUTES.UPDATE_WORK_EMPLOYEE(workId, allocationId),
			data,
		)
		.then((res) => res.data);
