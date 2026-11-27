import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { useQuery } from '@tanstack/react-query';
import {
	createUser,
	deleteUser,
	getUsers,
	login,
	logout,
	signup,
	updateUser,
} from '../fetchers/user';
import type { UpdateUserPayload, UserPayload } from '../types/user';

const USERS_KEY = ['users'];

export const useUsers = () =>
	useQuery({
		queryKey: USERS_KEY,
		queryFn: getUsers,
	});

export const useCreateUser = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (data: UserPayload) => createUser(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: USERS_KEY });
			toast.success('Empregado cadastrado com sucesso.');
		},
		onError: () => {
			toast.error('Falha ao cadastrar empregado.');
		},
	});
};

export const useUpdateUser = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: ({ id, data }: { id: string; data: UpdateUserPayload }) =>
			updateUser(id, data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: USERS_KEY });
			toast.success('Empregado atualizado com sucesso.');
		},
		onError: () => {
			toast.error('Falha ao atualizar empregado.');
		},
	});
};

export const useDeleteUser = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (id: string) => deleteUser(id),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: USERS_KEY });
			toast.success('Empregado removido.');
		},
		onError: () => {
			toast.error('Falha ao remover empregado.');
		},
	});
};

export const useLogin = () => {
	return useMutation({
		mutationFn: login,
	});
};

export const useSignup = () => {
	return useMutation({
		mutationFn: signup,
	});
};

export const useLogout = () => {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: logout,
		onSuccess: () => {
			queryClient.clear();
		},
		onError: () => {
			toast.error('Falha ao sair da conta');
		},
	});
};
