import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
	addExtraCostToWork,
	addMaterialToWork,
	allocateEmployeeToWork,
	createWork,
	deallocateEmployeeFromWork,
	deleteExtraCostFromWork,
	deleteMaterialFromWork,
	deleteWork,
	getWorkById,
	getWorks,
	updateEmployeeFromWork,
	updateExtraCostFromWork,
	updateMaterialFromWork,
	updateWork,
} from '../fetchers/work';
import type {
	AddExtraCostPayload,
	AddMaterialPayload,
	AllocateEmployeePayload,
	UpdateEmployeeAllocationPayload,
	UpdateExtraCostPayload,
	UpdateMaterialPayload,
	WorkPayload,
} from '../types/work';
import { notifyMutationError } from '../utils/notify';

const WORKS_KEY = ['works'];

export const useWorks = () =>
	useQuery({
		queryKey: WORKS_KEY,
		queryFn: getWorks,
	});

export const useWork = (id: string) =>
	useQuery({
		queryKey: [...WORKS_KEY, id],
		queryFn: () => getWorkById(id),
		enabled: id.length > 0,
	});

export const useCreateWork = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: WorkPayload) => createWork(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			toast.success('Tarefa cadastrada com sucesso.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao cadastrar tarefa.');
		},
	});
};

export const useUpdateWork = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: WorkPayload }) =>
			updateWork(id, data),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			queryClient.invalidateQueries({ queryKey: [...WORKS_KEY, variables.id] });
			queryClient.invalidateQueries({ queryKey: ['services'] });
			toast.success('Tarefa atualizada com sucesso.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao atualizar tarefa.');
		},
	});
};

export const useDeleteWork = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteWork(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			queryClient.invalidateQueries({ queryKey: ['services'] });
			toast.success('Tarefa removida.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao remover tarefa.');
		},
	});
};

export const useAddMaterialToWork = (workId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: AddMaterialPayload) => addMaterialToWork(workId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [...WORKS_KEY, workId] });
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			queryClient.invalidateQueries({ queryKey: ['services'] });
			toast.success('Material adicionado.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao adicionar material.');
		},
	});
};

export const useDeleteMaterialFromWork = (workId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (materialId: string) => deleteMaterialFromWork(workId, materialId),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [...WORKS_KEY, workId] });
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			queryClient.invalidateQueries({ queryKey: ['services'] });
			toast.success('Material removido.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao remover material.');
		},
	});
};

export const useUpdateMaterialFromWork = (workId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			materialId,
			data,
		}: {
			materialId: string;
			data: UpdateMaterialPayload;
		}) => updateMaterialFromWork(workId, materialId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [...WORKS_KEY, workId] });
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			queryClient.invalidateQueries({ queryKey: ['services'] });
			toast.success('Material atualizado.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao atualizar material.');
		},
	});
};

export const useAddExtraCostToWork = (workId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: AddExtraCostPayload) => addExtraCostToWork(workId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [...WORKS_KEY, workId] });
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			queryClient.invalidateQueries({ queryKey: ['services'] });
			toast.success('Custo extra adicionado.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao adicionar custo extra.');
		},
	});
};

export const useDeleteExtraCostFromWork = (workId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (extraCostId: string) =>
			deleteExtraCostFromWork(workId, extraCostId),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [...WORKS_KEY, workId] });
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			queryClient.invalidateQueries({ queryKey: ['services'] });
			toast.success('Custo extra removido.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao remover custo extra.');
		},
	});
};

export const useUpdateExtraCostFromWork = (workId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			extraCostId,
			data,
		}: {
			extraCostId: string;
			data: UpdateExtraCostPayload;
		}) => updateExtraCostFromWork(workId, extraCostId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [...WORKS_KEY, workId] });
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			queryClient.invalidateQueries({ queryKey: ['services'] });
			toast.success('Custo extra atualizado.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao atualizar custo extra.');
		},
	});
};

export const useAllocateEmployeeToWork = (workId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: AllocateEmployeePayload) =>
			allocateEmployeeToWork(workId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [...WORKS_KEY, workId] });
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			queryClient.invalidateQueries({ queryKey: ['services'] });
			toast.success('Empregado alocado.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao alocar empregado.');
		},
	});
};

export const useDeallocateEmployeeFromWork = (workId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (employeeId: string) => deallocateEmployeeFromWork(workId, employeeId),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [...WORKS_KEY, workId] });
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			queryClient.invalidateQueries({ queryKey: ['services'] });
			toast.success('Empregado removido da tarefa.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao remover empregado da tarefa.');
		},
	});
};

export const useUpdateEmployeeFromWork = (workId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({
			allocationId,
			data,
		}: {
			allocationId: string;
			data: UpdateEmployeeAllocationPayload;
		}) => updateEmployeeFromWork(workId, allocationId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [...WORKS_KEY, workId] });
			queryClient.invalidateQueries({ queryKey: WORKS_KEY });
			queryClient.invalidateQueries({ queryKey: ['services'] });
			toast.success('Empregado atualizado.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao atualizar empregado.');
		},
	});
};
