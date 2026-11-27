import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
	createService,
	createWorkForService,
	deleteService,
	deleteWorkFromService,
	getServiceById,
	getServices,
	updateService,
	updateServiceStatus,
} from '../fetchers/service';
import type { ServicePayload, ServiceStatusPayload } from '../types/service';
import type { WorkPayload } from '../types/work';
import { notifyMutationError } from '../utils/notify';

const SERVICES_KEY = ['services'];

export const useServices = () =>
	useQuery({
		queryKey: SERVICES_KEY,
		queryFn: getServices,
	});

export const useService = (id: string) =>
	useQuery({
		queryKey: [...SERVICES_KEY, id],
		queryFn: () => getServiceById(id),
		enabled: id.length > 0,
	});

export const useCreateService = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: ServicePayload) => createService(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: SERVICES_KEY });
			toast.success('Serviço cadastrado com sucesso.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao cadastrar serviço.');
		},
	});
};

export const useUpdateService = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: ServicePayload }) =>
			updateService(id, data),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: SERVICES_KEY });
			queryClient.invalidateQueries({ queryKey: [...SERVICES_KEY, variables.id] });
			toast.success('Serviço atualizado com sucesso.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao atualizar serviço.');
		},
	});
};

export const useUpdateServiceStatus = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: ServiceStatusPayload }) =>
			updateServiceStatus(id, data),
		onSuccess: (_, variables) => {
			queryClient.invalidateQueries({ queryKey: SERVICES_KEY });
			queryClient.invalidateQueries({ queryKey: [...SERVICES_KEY, variables.id] });
			toast.success('Status do serviço atualizado.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao atualizar status do serviço.');
		},
	});
};

export const useDeleteService = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteService(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: SERVICES_KEY });
			toast.success('Serviço removido.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao remover serviço.');
		},
	});
};

export const useCreateWorkForService = (serviceId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: WorkPayload) => createWorkForService(serviceId, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: SERVICES_KEY });
			queryClient.invalidateQueries({ queryKey: [...SERVICES_KEY, serviceId] });
			toast.success('Tarefa cadastrada com sucesso.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao cadastrar tarefa.');
		},
	});
};

export const useDeleteWorkFromService = (serviceId: string) => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (workId: string) => deleteWorkFromService(serviceId, workId),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: SERVICES_KEY });
			queryClient.invalidateQueries({ queryKey: [...SERVICES_KEY, serviceId] });
			toast.success('Tarefa removida.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao remover tarefa.');
		},
	});
};
