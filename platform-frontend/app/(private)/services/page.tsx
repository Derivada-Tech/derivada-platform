'use client';

import { useState } from 'react';
import { ExternalLink, Pencil, Trash2, UserPlus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button, Modal, StatusBadge, Table } from '@/app/_components/ui';
import type { TableAction, TableColumn } from '@/app/_components/ui';
import { PageHeader } from '../_components/PageHeader';
import {
	useCreateService,
	useDeleteService,
	useServices,
	useUpdateService,
	useUpdateServiceStatus,
} from '@/lib/hooks/service';
import { useCustomers } from '@/lib/hooks/customer';
import type { Service, ServicePayload, ServiceStatus } from '@/lib/types/service';
import styles from './services.module.scss';

interface ServiceForm {
	nome: string;
	descricao: string;
	clienteId: string;
	status: ServiceStatus;
}

const emptyForm: ServiceForm = {
	nome: '',
	descricao: '',
	clienteId: '',
	status: 'pending',
};

const STATUS_MAP: Record<
	ServiceStatus,
	{ label: string; tone: 'warning' | 'info' | 'success' | 'danger' }
> = {
	pending: { label: 'Pendente', tone: 'warning' },
	in_progress: { label: 'Em Andamento', tone: 'info' },
	completed: { label: 'Concluído', tone: 'success' },
	cancelled: { label: 'Cancelado', tone: 'danger' },
};

function formToPayload(form: ServiceForm): ServicePayload {
	return {
		name: form.nome.trim(),
		description: form.descricao.trim(),
		customerId: form.clienteId || null,
	};
}

function getWorkTotal(work: Service['works'][number]) {
	return (
		(work.allocations?.reduce(
			(total, allocation) =>
				total + allocation.estimatedHours * allocation.hourlyRate,
			0,
		) ?? 0) +
		(work.materials?.reduce(
			(total, material) => total + material.unitValue * material.quantity,
			0,
		) ?? 0) +
		(work.extraCosts?.reduce((total, extraCost) => total + extraCost.value, 0) ?? 0)
	);
}

function getServiceTotal(service: Service) {
	return service.works?.reduce((total, work) => total + getWorkTotal(work), 0) ?? 0;
}

function formatCurrency(value: number) {
	return value.toLocaleString('pt-BR', {
		style: 'currency',
		currency: 'BRL',
	});
}

export default function ServicesPage() {
	const router = useRouter();
	const { data: services = [], isLoading } = useServices();
	const { data: customers = [] } = useCustomers();
	const createMutation = useCreateService();
	const updateMutation = useUpdateService();
	const updateStatusMutation = useUpdateServiceStatus();
	const deleteMutation = useDeleteService();

	const [showForm, setShowForm] = useState(false);
	const [editId, setEditId] = useState<string | null>(null);
	const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);
	const [form, setForm] = useState<ServiceForm>({ ...emptyForm });
	const [errors, setErrors] = useState<Partial<Record<keyof ServiceForm, string>>>(
		{},
	);

	const isSaving =
		createMutation.isPending ||
		updateMutation.isPending ||
		updateStatusMutation.isPending;
	const isDeleting = deleteMutation.isPending;

	const handleChange = (key: keyof ServiceForm, value: string) => {
		setForm((current) => ({ ...current, [key]: value }));
		if (errors[key]) {
			setErrors((current) => ({ ...current, [key]: '' }));
		}
	};

	const resetFormState = () => {
		setShowForm(false);
		setEditId(null);
		setForm({ ...emptyForm });
		setErrors({});
	};

	const validate = () => {
		const nextErrors: Partial<Record<keyof ServiceForm, string>> = {};
		if (!form.nome.trim()) nextErrors.nome = 'Obrigatório';
		setErrors(nextErrors);
		return Object.keys(nextErrors).length === 0;
	};

	const handleClose = () => {
		if (isSaving) return;
		resetFormState();
	};

	const handleRegister = () => {
		resetFormState();
		setShowForm(true);
	};

	const handleEdit = (service: Service) => {
		setEditId(service.id);
		setForm({
			nome: service.name,
			descricao: service.description,
			clienteId: service.customerId || '',
			status: service.status,
		});
		setErrors({});
		setShowForm(true);
	};

	const handleSave = async () => {
		if (!validate()) return;

		if (editId) {
			const service = services.find((current) => current.id === editId);
			try {
				await updateMutation.mutateAsync({ id: editId, data: formToPayload(form) });

				if (service && service.status !== form.status) {
					await updateStatusMutation.mutateAsync({
						id: editId,
						data: { status: form.status },
					});
				}

				resetFormState();
			} catch {
				// Toasts are handled by the mutations.
			}
			return;
		}

		createMutation.mutate(formToPayload(form), { onSuccess: resetFormState });
	};

	const handleConfirmDelete = () => {
		if (!serviceToDelete) return;
		deleteMutation.mutate(serviceToDelete.id, {
			onSuccess: () => setServiceToDelete(null),
		});
	};

	const columns: TableColumn<Service>[] = [
		{
			key: 'name',
			header: 'Serviço',
			sortable: true,
			filterable: true,
			accessor: (service) => (
				<button
					type="button"
					className={styles.titleLink}
					onClick={() => router.push(`/services/${service.id}`)}
				>
					<span>{service.name}</span>
					<ExternalLink size={12} color="#F2D522" />
				</button>
			),
		},
		{
			key: 'customer',
			header: 'Cliente',
			filterable: true,
			accessor: (service) => (
				<span className={styles.muted}>{service.customer?.name || '—'}</span>
			),
			searchValue: (service) => service.customer?.name ?? '',
		},
		{
			key: 'status',
			header: 'Status',
			sortable: true,
			filterable: true,
			accessor: (service) => {
				const config = STATUS_MAP[service.status] ?? STATUS_MAP.pending;
				return <StatusBadge text={config.label} tone={config.tone} />;
			},
			filterValue: (service) => STATUS_MAP[service.status]?.label ?? service.status,
		},
		{
			key: 'description',
			header: 'Descrição',
			filterable: true,
			accessor: (service) => service.description || '—',
			searchValue: (service) => service.description,
		},
		{
			key: 'works',
			header: 'Tarefas',
			sortable: true,
			align: 'center',
			accessor: (service) => service.works?.length ?? 0,
			sortValue: (service) => service.works?.length ?? 0,
		},
		{
			key: 'employees',
			header: 'Empregados',
			sortable: true,
			align: 'center',
			accessor: (service) =>
				service.works?.reduce((total, work) => total + (work.allocations?.length ?? 0), 0) ?? 0,
			sortValue: (service) =>
				service.works?.reduce((total, work) => total + (work.allocations?.length ?? 0), 0) ?? 0,
		},
		{
			key: 'total',
			header: 'Total',
			sortable: true,
			accessor: (service) => formatCurrency(getServiceTotal(service)),
			sortValue: (service) => getServiceTotal(service),
		},
	];

	const actions: TableAction<Service>[] = [
		{ icon: Pencil, label: 'Editar', onClick: (service) => handleEdit(service) },
		{
			icon: Trash2,
			label: 'Remover',
			tone: 'danger',
			onClick: (service) => setServiceToDelete(service),
		},
	];

	return (
		<main className={styles.page}>
			<PageHeader title="CADASTRO DE SERVIÇOS" />

			<Modal
				isOpen={showForm}
				onClose={handleClose}
				title={editId ? 'Editar serviço' : 'Cadastrar serviço'}
				description="Defina os dados principais do serviço."
				size="lg"
				onBack={handleClose}
				backLabel="Cancelar"
				onContinue={handleSave}
				continueLabel="Salvar"
				isContinueLoading={isSaving}
				closeOnBackdropClick={!isSaving}
			>
				<div className={styles.formBody}>
					<div className={styles.rowTop}>
						<Field label="*Nome" error={errors.nome}>
							<Inp
								value={form.nome}
								onChange={(value) => handleChange('nome', value)}
								placeholder="Nome do serviço"
								error={!!errors.nome}
							/>
						</Field>

						<Field label="Cliente">
							<select
								className={styles.select}
								value={form.clienteId}
								onChange={(e) => handleChange('clienteId', e.target.value)}
							>
								<option value="">Selecione um cliente...</option>
								{customers.map((c) => (
									<option key={c.id} value={c.id}>
										{c.name}
									</option>
								))}
							</select>
						</Field>

						{editId && (
							<Field label="Status">
								<select
									className={styles.select}
									value={form.status}
									onChange={(e) => handleChange('status', e.target.value as ServiceStatus)}
								>
									{Object.entries(STATUS_MAP).map(([key, config]) => (
										<option key={key} value={key}>
											{config.label}
										</option>
									))}
								</select>
							</Field>
						)}
					</div>

					<Field label="Descrição">
						<textarea
							value={form.descricao}
							onChange={(event) => handleChange('descricao', event.target.value)}
							placeholder="Descrição do serviço..."
							className={styles.textarea}
						/>
					</Field>
				</div>
			</Modal>

			<Modal
				isOpen={serviceToDelete !== null}
				onClose={() => {
					if (!isDeleting) setServiceToDelete(null);
				}}
				title="Remover serviço"
				description={
					serviceToDelete
						? `Tem certeza que deseja remover "${serviceToDelete.name}"? As tarefas associadas também serão removidas.`
						: undefined
				}
				size="md"
				hideFooter
				closeOnBackdropClick={!isDeleting}
			>
				<div className={styles.formActions}>
					<Button
						text="Cancelar"
						backgroundColor="ghost"
						onClick={() => setServiceToDelete(null)}
						disabled={isDeleting}
					/>
					<Button
						text="Remover"
						backgroundColor="danger"
						onClick={handleConfirmDelete}
						isLoading={isDeleting}
					/>
				</div>
			</Modal>

			<div className={styles.listCard}>
				<div className={styles.listHeader}>
					<div className={styles.listTop}>
						<h2 className={styles.listTitle}>Serviços</h2>
					</div>
				</div>

				<Table<Service>
					data={services}
					columns={columns}
					actions={actions}
					isLoading={isLoading}
					rowKey={(service) => service.id}
					pageSize={10}
					searchPlaceholder="Buscar serviço..."
					emptyText="Nenhum serviço encontrado."
					headerExtra={
						!showForm && (
							<Button
								onClick={handleRegister}
								icon={UserPlus}
								text="Registrar serviço"
							/>
						)
					}
				/>
			</div>

			<footer className={styles.footer}>
				© {new Date().getFullYear()} Derivada Serviços Elétricos · Todos os direitos reservados.
			</footer>
		</main>
	);
}

function Field({
	label,
	error,
	children,
}: {
	label: string;
	error?: string;
	children: React.ReactNode;
}) {
	return (
		<div className={styles.field}>
			<label className={styles.fieldLabel}>{label}</label>
			{children}
			{error && <span className={styles.fieldError}>{error}</span>}
		</div>
	);
}

function Inp({
	value,
	onChange,
	placeholder,
	error,
}: {
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	error?: boolean;
}) {
	return (
		<input
			value={value}
			onChange={(event) => onChange(event.target.value)}
			placeholder={placeholder}
			className={`${styles.input} ${error ? styles.inputError : ''}`}
		/>
	);
}
