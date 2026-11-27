'use client';

import { useState } from 'react';
import { Pencil, Trash2, UserPlus } from 'lucide-react';
import { PageHeader } from '../_components/PageHeader';
import { Button, Table } from '@/app/_components/ui';
import type { TableAction, TableColumn } from '@/app/_components/ui';
import {
	useCreateCustomer,
	useCustomers,
	useDeleteCustomer,
	useUpdateCustomer,
} from '@/lib/hooks/customer';
import type { Customer, CustomerPayload } from '@/lib/types/customer';
import { CustomerModal, DeleteCustomerModal } from './components';
import type { CustomerForm, CustomerFormStep } from './components';
import styles from './customers.module.scss';

function formatCNPJ(v: string) {
	const d = v.replace(/\D/g, '').slice(0, 14);
	return d
		.replace(/^(\d{2})(\d)/, '$1.$2')
		.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
		.replace(/\.(\d{3})(\d)/, '.$1/$2')
		.replace(/(\d{4})(\d)/, '$1-$2');
}
function formatPhone(v: string) {
	const d = v.replace(/\D/g, '').slice(0, 11);
	return d.length <= 10
		? d.replace(/^(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').trim()
		: d.replace(/^(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3').trim();
}
function formatCEP(v: string) {
	const d = v.replace(/\D/g, '').slice(0, 8);
	return d.replace(/^(\d{5})(\d{0,3})/, '$1-$2').replace(/-$/, '');
}

const emptyForm: CustomerForm = {
	nome: '',
	cnpj: '',
	email: '',
	telefone: '',
	logradouro: '',
	numero: '',
	complemento: '',
	bairro: '',
	cep: '',
	cidade: '',
};

function customerToForm(c: Customer): CustomerForm {
	return {
		nome: c.name ?? '',
		cnpj: c.cnpj ?? '',
		email: c.email ?? '',
		telefone: c.phone ?? '',
		logradouro: c.address?.street ?? '',
		numero: c.address?.number ?? '',
		complemento: c.address?.complement ?? '',
		bairro: c.address?.neighborhood ?? '',
		cep: c.address?.postalCode ?? '',
		cidade: c.address?.city ?? '',
	};
}

function formToPayload(form: CustomerForm): CustomerPayload {
	const trim = (v: string) => v.trim();
	const optional = (v: string) => {
		const t = trim(v);
		return t.length === 0 ? null : t;
	};

	const hasAddress =
		form.logradouro.trim() !== '' ||
		form.numero.trim() !== '' ||
		form.complemento.trim() !== '' ||
		form.bairro.trim() !== '' ||
		form.cep.trim() !== '' ||
		form.cidade.trim() !== '';

	return {
		name: trim(form.nome),
		cnpj: optional(form.cnpj),
		email: optional(form.email),
		phone: optional(form.telefone),
		address: hasAddress
			? {
					street: optional(form.logradouro),
					number: optional(form.numero),
					complement: optional(form.complemento),
					neighborhood: optional(form.bairro),
					postalCode: optional(form.cep),
					city: optional(form.cidade),
				}
			: null,
	};
}

export default function CustomerPage() {
	const { data: customers = [], isLoading } = useCustomers();
	const createMutation = useCreateCustomer();
	const updateMutation = useUpdateCustomer();
	const deleteMutation = useDeleteCustomer();

	const [showForm, setShowForm] = useState(false);
	const [formStep, setFormStep] = useState<CustomerFormStep>('customer');
	const [editId, setEditId] = useState<string | null>(null);
	const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
	const [form, setForm] = useState<CustomerForm>({ ...emptyForm });
	const [errors, setErrors] = useState<Partial<Record<keyof CustomerForm, string>>>({});
	const [cepOk, setCepOk] = useState(false);

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const isDeleting = deleteMutation.isPending;

	const handleChange = (k: keyof CustomerForm, raw: string) => {
		let v = raw;
		if (k === 'cnpj') v = formatCNPJ(raw);
		if (k === 'telefone') v = formatPhone(raw);
		if (k === 'cep') {
			v = formatCEP(raw);
			setCepOk(v.replace(/\D/g, '').length === 8);
		}
		setForm((p) => ({ ...p, [k]: v }));
		if (errors[k]) setErrors((p) => ({ ...p, [k]: '' }));
	};

	const resetFormState = () => {
		setShowForm(false);
		setFormStep('customer');
		setEditId(null);
		setForm({ ...emptyForm });
		setErrors({});
		setCepOk(false);
	};

	const validateCustomerData = () => {
		const e: Partial<Record<keyof CustomerForm, string>> = {};
		if (!form.nome.trim()) e.nome = 'Obrigatório';

		if (form.cnpj.trim() && form.cnpj.replace(/\D/g, '').length < 14) {
			e.cnpj = 'CNPJ inválido';
		}
		if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
			e.email = 'E-mail inválido';
		}
		if (form.telefone.trim() && form.telefone.replace(/\D/g, '').length < 10) {
			e.telefone = 'Telefone inválido';
		}

		setErrors(e);
		return !Object.keys(e).length;
	};

	const handleClose = () => {
		if (isSaving) return;
		resetFormState();
	};

	const handleContinueToAddress = () => {
		if (!validateCustomerData()) return;
		setFormStep('address');
	};

	const handleSave = () => {
		if (!validateCustomerData()) {
			setFormStep('customer');
			return;
		}
		const payload = formToPayload(form);
		if (editId !== null) {
			updateMutation.mutate(
				{ id: editId, data: payload },
				{ onSuccess: resetFormState },
			);
		} else {
			createMutation.mutate(payload, { onSuccess: resetFormState });
		}
	};

	const handleRegister = () => {
		setEditId(null);
		setForm({ ...emptyForm });
		setErrors({});
		setCepOk(false);
		setFormStep('customer');
		setShowForm(true);
	};

	const handleEdit = (u: Customer) => {
		const f = customerToForm(u);
		setForm(f);
		setCepOk(f.cep.replace(/\D/g, '').length === 8);
		setEditId(u.id);
		setFormStep('customer');
		setShowForm(true);
	};

	const handleDelete = (customer: Customer) => {
		setCustomerToDelete(customer);
	};

	const handleCloseDelete = () => {
		if (isDeleting) return;
		setCustomerToDelete(null);
	};

	const handleConfirmDelete = () => {
		if (!customerToDelete) return;
		deleteMutation.mutate(customerToDelete.id, {
			onSuccess: () => setCustomerToDelete(null),
		});
	};

	const columns: TableColumn<Customer>[] = [
		{
			key: 'name',
			header: 'Nome',
			sortable: true,
			filterable: true,
			accessor: (c) => c.name,
		},
		{
			key: 'cnpj',
			header: 'CNPJ',
			sortable: true,
			accessor: (c) => c.cnpj ?? '—',
		},
		{
			key: 'email',
			header: 'E-mail',
			sortable: true,
			filterable: true,
			accessor: (c) => c.email ?? '—',
		},
		{
			key: 'phone',
			header: 'Telefone',
			accessor: (c) => c.phone ?? '—',
		},
		{
			key: 'city',
			header: 'Cidade',
			sortable: true,
			filterable: true,
			accessor: (c) => c.address?.city ?? '—',
			sortValue: (c) => c.address?.city ?? '',
			filterValue: (c) => c.address?.city ?? '',
		},
	];

	const actions: TableAction<Customer>[] = [
		{ icon: Pencil, label: 'Editar', onClick: (u) => handleEdit(u) },
		{
			icon: Trash2,
			label: 'Remover',
			tone: 'danger',
			onClick: (u) => handleDelete(u),
		},
	];

	return (
		<main className={styles.page}>
			<PageHeader title="CADASTRO DE CLIENTES" />

			<CustomerModal
				isOpen={showForm}
				onClose={handleClose}
				isEditing={editId !== null}
				step={formStep}
				form={form}
				errors={errors}
				cepOk={cepOk}
				isSaving={isSaving}
				onBackToCustomer={() => {
					if (!isSaving) setFormStep('customer');
				}}
				onContinue={handleContinueToAddress}
				onSave={handleSave}
				onChange={handleChange}
			/>

			<DeleteCustomerModal
				customer={customerToDelete}
				isDeleting={isDeleting}
				onClose={handleCloseDelete}
				onConfirm={handleConfirmDelete}
			/>

			<div className={styles.listCard}>
				<div className={styles.listHeader}>
					<h2 className={styles.listTitle}>Clientes</h2>
				</div>
				<Table<Customer>
					data={customers}
					columns={columns}
					actions={actions}
					rowKey={(u) => u.id}
					isLoading={isLoading}
					searchPlaceholder="Buscar..."
					emptyText="Nenhum cliente encontrado."
					headerExtra={
						!showForm && (
							<Button
								onClick={handleRegister}
								icon={UserPlus}
								text="Registrar cliente"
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
