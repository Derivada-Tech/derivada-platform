import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
	createCustomer,
	deleteCustomer,
	getCustomers,
	updateCustomer,
} from '../fetchers/customer';
import type { CustomerPayload } from '../types/customer';
import { notifyMutationError } from '../utils/notify';

const CUSTOMERS_KEY = ['customers'];

export const useCustomers = () =>
	useQuery({
		queryKey: CUSTOMERS_KEY,
		queryFn: getCustomers,
	});

export const useCreateCustomer = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: CustomerPayload) => createCustomer(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: CUSTOMERS_KEY });
			toast.success('Cliente cadastrado com sucesso.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao cadastrar cliente.');
		},
	});
};

export const useUpdateCustomer = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: CustomerPayload }) =>
			updateCustomer(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: CUSTOMERS_KEY });
			toast.success('Cliente atualizado com sucesso.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao atualizar cliente.');
		},
	});
};

export const useDeleteCustomer = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteCustomer(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: CUSTOMERS_KEY });
			toast.success('Cliente removido.');
		},
		onError: (error) => {
			notifyMutationError(error, 'Falha ao remover cliente.');
		},
	});
};
