import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
	createEmployee,
	deleteEmployee,
	getEmployees,
	updateEmployee,
} from '../fetchers/employee';
import type { CreateEmployeePayload, EmployeePayload } from '../types/employee';
import { notifyMutationError } from '../utils/notify';

const EMPLOYEES_KEY = ['employees'];

export const useEmployees = () =>
	useQuery({
		queryKey: EMPLOYEES_KEY,
		queryFn: getEmployees,
	});

export const useCreateEmployee = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: CreateEmployeePayload) => createEmployee(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY });
			toast.success('Empregado cadastrado com sucesso.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao cadastrar empregado.');
		},
	});
};

export const useUpdateEmployee = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: EmployeePayload }) =>
			updateEmployee(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY });
			toast.success('Empregado atualizado com sucesso.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao atualizar empregado.');
		},
	});
};

export const useDeleteEmployee = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteEmployee(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY });
			toast.success('Empregado removido.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao remover empregado.');
		},
	});
};
