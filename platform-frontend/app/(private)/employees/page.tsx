'use client';

import { useState } from 'react';
import { Check, Copy, Pencil, Trash2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { Button, Modal, Table } from '@/app/_components/ui';
import type { TableAction, TableColumn } from '@/app/_components/ui';
import { PageHeader } from '../_components/PageHeader';
import {
	useCreateEmployee,
	useDeleteEmployee,
	useEmployees,
	useUpdateEmployee,
} from '@/lib/hooks/employee';
import { useCanWrite } from '@/lib/hooks/auth';
import type { AccessLevel } from '@/lib/types/auth';
import type {
	CreateEmployeePayload,
	Employee,
	EmployeePayload,
} from '@/lib/types/employee';
import styles from './employees.module.scss';

interface EmployeeForm {
	nome: string;
	email: string;
	valorHora: string;
	accessLevel: AccessLevel;
	senha: string;
}

interface InviteInfo {
	name: string;
	link: string;
}

const ACCESS_OPTIONS: { value: AccessLevel; label: string }[] = [
	{ value: 'Read', label: 'Leitura (somente visualizar)' },
	{ value: 'Write', label: 'Escrita (criar e editar)' },
	{ value: 'Execute', label: 'Execução (acesso total)' },
];

const ACCESS_LABEL: Record<AccessLevel, string> = {
	Read: 'Leitura',
	Write: 'Escrita',
	Execute: 'Execução',
};

const emptyForm: EmployeeForm = {
	nome: '',
	email: '',
	valorHora: '',
	accessLevel: 'Read',
	senha: '',
};

function employeeToForm(employee: Employee): EmployeeForm {
	return {
		nome: employee.name,
		email: employee.email,
		valorHora: (employee.hourlyRate ?? 0).toString(),
		accessLevel: employee.accessLevel ?? 'Read',
		senha: '',
	};
}

function formToPayload(form: EmployeeForm): EmployeePayload {
	return {
		name: form.nome.trim(),
		email: form.email.trim(),
		hourlyRate: Number(form.valorHora) || 0,
		accessLevel: form.accessLevel,
	};
}

function formToCreatePayload(form: EmployeeForm): CreateEmployeePayload {
	const password = form.senha.trim();
	return {
		...formToPayload(form),
		// Omit when blank -> backend returns an inviteToken to share.
		...(password ? { password } : {}),
	};
}

function buildInviteLink(token: string) {
	const origin = typeof window !== 'undefined' ? window.location.origin : '';
	return `${origin}/employee/accept-invite?token=${token}`;
}

export default function EmployeesPage() {
	const canWrite = useCanWrite();
	const { data: employees = [], isLoading } = useEmployees();
	const createMutation = useCreateEmployee();
	const updateMutation = useUpdateEmployee();
	const deleteMutation = useDeleteEmployee();

	const [showForm, setShowForm] = useState(false);
	const [editId, setEditId] = useState<string | null>(null);
	const [employeeToDelete, setEmployeeToDelete] = useState<Employee | null>(null);
	const [form, setForm] = useState<EmployeeForm>({ ...emptyForm });
	const [errors, setErrors] = useState<Partial<Record<keyof EmployeeForm, string>>>(
		{},
	);
	const [inviteInfo, setInviteInfo] = useState<InviteInfo | null>(null);
	const [copied, setCopied] = useState(false);

	const isSaving = createMutation.isPending || updateMutation.isPending;
	const isDeleting = deleteMutation.isPending;
	const isEditing = editId !== null;

	const handleChange = (key: keyof EmployeeForm, raw: string) => {
		setForm((current) => ({ ...current, [key]: raw }));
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
		const nextErrors: Partial<Record<keyof EmployeeForm, string>> = {};

		if (!form.nome.trim()) nextErrors.nome = 'Obrigatório';
		if (!form.email.trim()) nextErrors.email = 'Obrigatório';
		else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
			nextErrors.email = 'E-mail inválido';
		if (Number(form.valorHora) < 0) nextErrors.valorHora = 'Valor inválido';
		// Password is optional on create; only validate length when provided.
		if (!editId && form.senha.trim() && form.senha.trim().length < 6)
			nextErrors.senha = 'Mínimo de 6 caracteres';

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

	const handleEdit = (employee: Employee) => {
		setEditId(employee.id);
		setForm(employeeToForm(employee));
		setErrors({});
		setShowForm(true);
	};

	const handleSave = async () => {
		if (!validate()) return;

		try {
			if (editId) {
				await updateMutation.mutateAsync({ id: editId, data: formToPayload(form) });
				resetFormState();
				return;
			}

			const created = await createMutation.mutateAsync(formToCreatePayload(form));
			resetFormState();

			// Blank password -> backend returns an invite token to share.
			// Password set -> employee is active immediately (inviteToken is null).
			if (created?.inviteToken) {
				setInviteInfo({
					name: created.name,
					link: buildInviteLink(created.inviteToken),
				});
			}
		} catch {
			// Error toast is handled by the mutation hooks.
		}
	};

	const handleConfirmDelete = () => {
		if (!employeeToDelete) return;
		deleteMutation.mutate(employeeToDelete.id, {
			onSuccess: () => setEmployeeToDelete(null),
		});
	};

	const handleCopyInvite = async () => {
		if (!inviteInfo) return;
		try {
			await navigator.clipboard.writeText(inviteInfo.link);
			setCopied(true);
			toast.success('Link copiado.');
			setTimeout(() => setCopied(false), 2000);
		} catch {
			toast.error('Não foi possível copiar o link.');
		}
	};

	const closeInvite = () => {
		setInviteInfo(null);
		setCopied(false);
	};

	const columns: TableColumn<Employee>[] = [
		{
			key: 'name',
			header: 'Nome',
			sortable: true,
			filterable: true,
		},
		{
			key: 'email',
			header: 'E-mail',
			sortable: true,
			filterable: true,
		},
		{
			key: 'accessLevel',
			header: 'Permissão',
			sortable: true,
			accessor: (employee) => ACCESS_LABEL[employee.accessLevel] ?? '—',
		},
		{
			key: 'hourlyRate',
			header: 'Valor/Hora',
			sortable: true,
			accessor: (employee) =>
				(employee.hourlyRate ?? 0).toLocaleString('pt-BR', {
					style: 'currency',
					currency: 'BRL',
				}),
			sortValue: (employee) => employee.hourlyRate ?? 0,
		},
	];

	const actions: TableAction<Employee>[] = canWrite
		? [
				{ icon: Pencil, label: 'Editar', onClick: (employee) => handleEdit(employee) },
				{
					icon: Trash2,
					label: 'Remover',
					tone: 'danger',
					onClick: (employee) => setEmployeeToDelete(employee),
				},
			]
		: [];

	return (
		<main className={styles.page}>
			<PageHeader title="CADASTRO DE EMPREGADOS" />

			<Modal
				isOpen={showForm}
				onClose={handleClose}
				title={isEditing ? 'Editar empregado' : 'Cadastrar empregado'}
				description="Preencha os dados principais do empregado."
				size="lg"
				onBack={handleClose}
				backLabel="Cancelar"
				onContinue={handleSave}
				continueLabel="Salvar"
				isContinueLoading={isSaving}
				closeOnBackdropClick={!isSaving}
			>
				<div className={styles.formBody}>
					<Field label="*Nome" error={errors.nome}>
						<Inp
							value={form.nome}
							onChange={(value) => handleChange('nome', value)}
							placeholder="Nome completo"
							error={!!errors.nome}
						/>
					</Field>

					<Field label="*E-mail" error={errors.email}>
						<Inp
							value={form.email}
							onChange={(value) => handleChange('email', value)}
							placeholder="email@empresa.com"
							error={!!errors.email}
						/>
					</Field>

					<Field label="*Permissão" error={errors.accessLevel}>
						<Sel
							value={form.accessLevel}
							onChange={(value) => handleChange('accessLevel', value)}
							options={ACCESS_OPTIONS}
						/>
					</Field>

					<Field label="Valor/Hora" error={errors.valorHora}>
						<Inp
							value={form.valorHora}
							onChange={(value) => handleChange('valorHora', value)}
							placeholder="0.00"
							type="number"
							error={!!errors.valorHora}
						/>
					</Field>

					{!isEditing && (
						<Field
							label="Senha (opcional)"
							error={errors.senha}
							hint="Deixe em branco para gerar um link de ativação. Se preenchida, o empregado já entra com esta senha."
						>
							<Inp
								value={form.senha}
								onChange={(value) => handleChange('senha', value)}
								placeholder="Mínimo de 6 caracteres"
								type="password"
								error={!!errors.senha}
							/>
						</Field>
					)}
				</div>
			</Modal>

			<Modal
				isOpen={inviteInfo !== null}
				onClose={closeInvite}
				title="Empregado cadastrado"
				description={
					inviteInfo
						? `Envie este link de ativação para ${inviteInfo.name}.`
						: undefined
				}
				size="md"
				hideFooter
			>
				<div className={styles.inviteBox}>
					<p className={styles.inviteNote}>
						O empregado usa este link para definir a própria senha. Ele
						<strong> não será exibido novamente</strong>, então copie-o agora.
					</p>

					<div className={styles.inviteLinkRow}>
						<input
							className={styles.input}
							value={inviteInfo?.link ?? ''}
							readOnly
							onFocus={(event) => event.target.select()}
						/>
						<Button
							text={copied ? 'Copiado' : 'Copiar link'}
							icon={copied ? Check : Copy}
							onClick={handleCopyInvite}
						/>
					</div>

					<div className={styles.deleteActions}>
						<Button text="Fechar" backgroundColor="ghost" onClick={closeInvite} />
					</div>
				</div>
			</Modal>

			<Modal
				isOpen={employeeToDelete !== null}
				onClose={() => {
					if (!isDeleting) setEmployeeToDelete(null);
				}}
				title="Remover empregado"
				description={
					employeeToDelete
						? `Tem certeza que deseja remover "${employeeToDelete.name}"?`
						: undefined
				}
				size="md"
				hideFooter
				closeOnBackdropClick={!isDeleting}
			>
				<div className={styles.deleteActions}>
					<Button
						text="Cancelar"
						backgroundColor="ghost"
						onClick={() => setEmployeeToDelete(null)}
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
					<h2 className={styles.listTitle}>Empregados</h2>
				</div>

				<Table<Employee>
					data={employees}
					columns={columns}
					actions={actions}
					rowKey={(employee) => employee.id}
					isLoading={isLoading}
					searchPlaceholder="Buscar empregado..."
					emptyText="Nenhum empregado encontrado."
					headerExtra={
						canWrite && !showForm ? (
							<Button
								onClick={handleRegister}
								icon={UserPlus}
								text="Registrar empregado"
							/>
						) : undefined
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
	hint,
	children,
}: {
	label: string;
	error?: string;
	hint?: string;
	children: React.ReactNode;
}) {
	return (
		<div className={styles.field}>
			<label className={styles.fieldLabel}>{label}</label>
			{children}
			{error ? (
				<span className={styles.fieldError}>{error}</span>
			) : hint ? (
				<span className={styles.fieldHint}>{hint}</span>
			) : null}
		</div>
	);
}

function Inp({
	value,
	onChange,
	placeholder,
	type = 'text',
	error,
}: {
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	type?: string;
	error?: boolean;
}) {
	return (
		<input
			type={type}
			value={value}
			onChange={(event) => onChange(event.target.value)}
			placeholder={placeholder}
			className={`${styles.input} ${error ? styles.inputError : ''}`}
		/>
	);
}

function Sel({
	value,
	onChange,
	options,
	error,
}: {
	value: string;
	onChange: (value: string) => void;
	options: { value: string; label: string }[];
	error?: boolean;
}) {
	return (
		<select
			value={value}
			onChange={(event) => onChange(event.target.value)}
			className={`${styles.select} ${error ? styles.selectError : ''}`}
		>
			{options.map((option) => (
				<option key={option.value} value={option.value}>
					{option.label}
				</option>
			))}
		</select>
	);
}
