'use client';

import { useMemo, useState } from 'react';
import { ArrowLeft, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Button, Modal, Table } from '@/app/_components/ui';
import type { TableAction, TableColumn } from '@/app/_components/ui';
import { PageHeader } from '../../_components/PageHeader';
import { CadMaterialProcessor } from './components';
import type { ApprovedCadMaterial } from './components';
import { useEmployees } from '@/lib/hooks/employee';
import {
	useAddExtraCostToWork,
	useAddMaterialToWork,
	useAllocateEmployeeToWork,
	useDeallocateEmployeeFromWork,
	useDeleteExtraCostFromWork,
	useDeleteMaterialFromWork,
	useUpdateEmployeeFromWork,
	useUpdateExtraCostFromWork,
	useUpdateMaterialFromWork,
	useWork,
} from '@/lib/hooks/work';
import type {
	EmployeeWorkAllocation,
	ExtraCostWork,
	MaterialWork,
} from '@/lib/types/work';
import styles from './page.module.scss';

type TabId = 'employees' | 'materials' | 'extras';

const emptyEmployeeForm = {
	employeeId: '',
	estimatedHours: '',
	hourlyRate: '',
};

const emptyMaterialForm = {
	name: '',
	description: '',
	unit: '',
	unitValue: '',
	quantity: '',
};

const emptyExtraForm = {
	description: '',
	value: '',
};

function formatCurrency(value: number) {
	return value.toLocaleString('pt-BR', {
		style: 'currency',
		currency: 'BRL',
	});
}

function formatNumber(value: number) {
	return value.toLocaleString('pt-BR', {
		minimumFractionDigits: 0,
		maximumFractionDigits: 2,
	});
}

export default function WorkDetailPage() {
	const params = useParams<{ id: string }>();
	const router = useRouter();
	const searchParams = useSearchParams();
	const workId = params?.id ?? '';
	const serviceId = searchParams.get('serviceId');
	const { data: work, isLoading } = useWork(workId);
	const { data: employees = [] } = useEmployees();

	const addMaterialMutation = useAddMaterialToWork(workId);
	const updateMaterialMutation = useUpdateMaterialFromWork(workId);
	const deleteMaterialMutation = useDeleteMaterialFromWork(workId);
	const addExtraMutation = useAddExtraCostToWork(workId);
	const updateExtraMutation = useUpdateExtraCostFromWork(workId);
	const deleteExtraMutation = useDeleteExtraCostFromWork(workId);
	const allocateEmployeeMutation = useAllocateEmployeeToWork(workId);
	const updateEmployeeMutation = useUpdateEmployeeFromWork(workId);
	const deallocateEmployeeMutation = useDeallocateEmployeeFromWork(workId);

	const [activeTab, setActiveTab] = useState<TabId>('employees');
	const [showEmployeeModal, setShowEmployeeModal] = useState(false);
	const [showMaterialModal, setShowMaterialModal] = useState(false);
	const [showCadImporter, setShowCadImporter] = useState(false);
	const [showExtraModal, setShowExtraModal] = useState(false);
	const [editingEmployee, setEditingEmployee] = useState<EmployeeWorkAllocation | null>(null);
	const [editingMaterial, setEditingMaterial] = useState<MaterialWork | null>(null);
	const [editingExtra, setEditingExtra] = useState<ExtraCostWork | null>(null);
	const [employeeToDelete, setEmployeeToDelete] = useState<EmployeeWorkAllocation | null>(null);
	const [materialToDelete, setMaterialToDelete] = useState<MaterialWork | null>(null);
	const [extraToDelete, setExtraToDelete] = useState<ExtraCostWork | null>(null);
	const [employeeForm, setEmployeeForm] = useState({ ...emptyEmployeeForm });
	const [materialForm, setMaterialForm] = useState({ ...emptyMaterialForm });
	const [extraForm, setExtraForm] = useState({ ...emptyExtraForm });
	const [employeeError, setEmployeeError] = useState('');
	const [materialError, setMaterialError] = useState('');
	const [extraError, setExtraError] = useState('');
	const [isImportingCad, setIsImportingCad] = useState(false);

	const userNameById = useMemo(
		() => new Map(employees.map((employee) => [employee.id, employee.name])),
		[employees],
	);
	const userHourlyRateById = useMemo(
		() => new Map(employees.map((employee) => [employee.id, employee.hourlyRate ?? 0])),
		[employees],
	);

	const totalEmployees =
		work?.allocations.reduce(
			(total, allocation) =>
				total + allocation.estimatedHours * allocation.hourlyRate,
			0,
		) ?? 0;
	const totalMaterials =
		work?.materials.reduce(
			(total, material) => total + material.unitValue * material.quantity,
			0,
		) ?? 0;
	const totalExtras =
		work?.extraCosts.reduce((total, extraCost) => total + extraCost.value, 0) ?? 0;

	const isEmployeeSaving =
		allocateEmployeeMutation.isPending || updateEmployeeMutation.isPending;
	const isMaterialSaving =
		addMaterialMutation.isPending || updateMaterialMutation.isPending || isImportingCad;
	const isExtraSaving = addExtraMutation.isPending || updateExtraMutation.isPending;

	const tabs: Array<{ id: TabId; label: string; total: number }> = [
		{ id: 'employees', label: 'Empregados', total: totalEmployees },
		{ id: 'materials', label: 'Materiais', total: totalMaterials },
		{ id: 'extras', label: 'Custos Extras', total: totalExtras },
	];

	const openEmployeeModal = (allocation?: EmployeeWorkAllocation) => {
		setEditingEmployee(allocation ?? null);
		setEmployeeForm(
			allocation
				? {
						employeeId: allocation.employeeId,
						estimatedHours: allocation.estimatedHours.toString(),
						hourlyRate: allocation.hourlyRate.toString(),
					}
				: { ...emptyEmployeeForm },
		);
		setEmployeeError('');
		setShowEmployeeModal(true);
	};

	const handleEmployeeSelection = (employeeId: string) => {
		setEmployeeForm((current) => ({
			...current,
			employeeId,
			hourlyRate:
				current.hourlyRate || !employeeId
					? current.hourlyRate
					: (userHourlyRateById.get(employeeId) ?? 0).toString(),
		}));
	};

	const openMaterialModal = (material?: MaterialWork) => {
		setEditingMaterial(material ?? null);
		setMaterialForm(
			material
				? {
						name: material.name,
						description: material.description,
						unit: material.unit,
						unitValue: material.unitValue.toString(),
						quantity: material.quantity.toString(),
					}
				: { ...emptyMaterialForm },
		);
		setMaterialError('');
		setShowMaterialModal(true);
	};

	const openExtraModal = (extra?: ExtraCostWork) => {
		setEditingExtra(extra ?? null);
		setExtraForm(
			extra
				? {
						description: extra.description,
						value: extra.value.toString(),
					}
				: { ...emptyExtraForm },
		);
		setExtraError('');
		setShowExtraModal(true);
	};

	const handleSaveEmployee = () => {
		if (!employeeForm.employeeId) {
			setEmployeeError('Selecione um empregado.');
			return;
		}

		const data = {
			employeeId: employeeForm.employeeId,
			estimatedHours: Number(employeeForm.estimatedHours) || 0,
			hourlyRate: Number(employeeForm.hourlyRate) || 0,
		};

		if (editingEmployee) {
			updateEmployeeMutation.mutate(
				{ allocationId: editingEmployee.id, data },
				{
					onSuccess: () => {
						setShowEmployeeModal(false);
						setEditingEmployee(null);
					},
				},
			);
			return;
		}

		allocateEmployeeMutation.mutate(data, {
			onSuccess: () => {
				setShowEmployeeModal(false);
				setEmployeeForm({ ...emptyEmployeeForm });
			},
		});
	};

	const handleSaveMaterial = () => {
		if (!materialForm.name.trim()) {
			setMaterialError('Informe o nome do material.');
			return;
		}

		const data = {
			name: materialForm.name.trim(),
			description: materialForm.description.trim(),
			unit: materialForm.unit.trim(),
			unitValue: Number(materialForm.unitValue) || 0,
			quantity: Number(materialForm.quantity) || 0,
		};

		if (editingMaterial) {
			updateMaterialMutation.mutate(
				{ materialId: editingMaterial.id, data },
				{
					onSuccess: () => {
						setShowMaterialModal(false);
						setEditingMaterial(null);
					},
				},
			);
			return;
		}

		addMaterialMutation.mutate(data, {
			onSuccess: () => {
				setShowMaterialModal(false);
				setMaterialForm({ ...emptyMaterialForm });
			},
		});
	};

	const handleImportCadMaterials = async (materials: ApprovedCadMaterial[]) => {
		if (materials.length === 0) {
			toast.error('Nenhum material com preço para adicionar.');
			return;
		}

		setIsImportingCad(true);
		try {
			const settled = await Promise.allSettled(
				materials.map((material) =>
					addMaterialMutation.mutateAsync({
						name: material.name.trim() || material.description.trim(),
						description: material.description.trim(),
						unit: material.unit.trim(),
						unitValue: material.unitValue,
						quantity: material.quantity,
					}),
				),
			);
			const failedCount = settled.filter((item) => item.status === 'rejected').length;
			const successCount = settled.length - failedCount;

			if (successCount > 0) {
				setShowCadImporter(false);
				setActiveTab('materials');
				toast.success(
					`${successCount} ${successCount === 1 ? 'material adicionado' : 'materiais adicionados'} pela importação CAD.`,
				);
			}

			if (failedCount > 0) {
				toast.error(
					`${failedCount} ${failedCount === 1 ? 'material falhou' : 'materiais falharam'} ao importar do CAD.`,
				);
			}
		} finally {
			setIsImportingCad(false);
		}
	};

	const handleSaveExtra = () => {
		if (!extraForm.description.trim()) {
			setExtraError('Informe a descrição.');
			return;
		}

		const data = {
			description: extraForm.description.trim(),
			value: Number(extraForm.value) || 0,
		};

		if (editingExtra) {
			updateExtraMutation.mutate(
				{ extraCostId: editingExtra.id, data },
				{
					onSuccess: () => {
						setShowExtraModal(false);
						setEditingExtra(null);
					},
				},
			);
			return;
		}

		addExtraMutation.mutate(data, {
			onSuccess: () => {
				setShowExtraModal(false);
				setExtraForm({ ...emptyExtraForm });
			},
		});
	};

	const employeeColumns: TableColumn<EmployeeWorkAllocation>[] = [
		{
			key: 'employeeId',
			header: 'Empregado',
			sortable: true,
			filterable: true,
			accessor: (allocation) =>
				userNameById.get(allocation.employeeId) ?? allocation.employeeId,
			searchValue: (allocation) =>
				userNameById.get(allocation.employeeId) ?? allocation.employeeId,
			sortValue: (allocation) =>
				userNameById.get(allocation.employeeId) ?? allocation.employeeId,
		},
		{
			key: 'estimatedHours',
			header: 'Horas',
			sortable: true,
			accessor: (allocation) => `${formatNumber(allocation.estimatedHours)}h`,
			sortValue: (allocation) => allocation.estimatedHours,
		},
		{
			key: 'hourlyRate',
			header: 'Valor/Hora',
			sortable: true,
			accessor: (allocation) => formatCurrency(allocation.hourlyRate),
			sortValue: (allocation) => allocation.hourlyRate,
		},
		{
			key: 'total',
			header: 'Total',
			sortable: true,
			accessor: (allocation) =>
				formatCurrency(allocation.estimatedHours * allocation.hourlyRate),
			sortValue: (allocation) =>
				allocation.estimatedHours * allocation.hourlyRate,
		},
	];

	const materialColumns: TableColumn<MaterialWork>[] = [
		{ key: 'name', header: 'Material', sortable: true, filterable: true },
		{
			key: 'description',
			header: 'Descrição',
			accessor: (material) => material.description || '—',
			searchValue: (material) => material.description,
		},
		{
			key: 'unit',
			header: 'Unidade',
			sortable: true,
			accessor: (material) => material.unit || '—',
			sortValue: (material) => material.unit,
		},
		{
			key: 'quantity',
			header: 'Quantidade',
			sortable: true,
			sortValue: (material) => material.quantity,
		},
		{
			key: 'unitValue',
			header: 'Valor Unit.',
			sortable: true,
			accessor: (material) => formatCurrency(material.unitValue),
			sortValue: (material) => material.unitValue,
		},
		{
			key: 'total',
			header: 'Total',
			sortable: true,
			accessor: (material) =>
				formatCurrency(material.unitValue * material.quantity),
			sortValue: (material) => material.unitValue * material.quantity,
		},
	];

	const extraColumns: TableColumn<ExtraCostWork>[] = [
		{
			key: 'description',
			header: 'Descrição',
			sortable: true,
			filterable: true,
		},
		{
			key: 'value',
			header: 'Valor',
			sortable: true,
			accessor: (extraCost) => formatCurrency(extraCost.value),
			sortValue: (extraCost) => extraCost.value,
		},
	];

	const employeeActions: TableAction<EmployeeWorkAllocation>[] = [
		{ icon: Pencil, label: 'Editar', onClick: (allocation) => openEmployeeModal(allocation) },
		{
			icon: Trash2,
			label: 'Remover',
			tone: 'danger',
			onClick: (allocation) => setEmployeeToDelete(allocation),
		},
	];

	const materialActions: TableAction<MaterialWork>[] = [
		{ icon: Pencil, label: 'Editar', onClick: (material) => openMaterialModal(material) },
		{
			icon: Trash2,
			label: 'Remover',
			tone: 'danger',
			onClick: (material) => setMaterialToDelete(material),
		},
	];

	const extraActions: TableAction<ExtraCostWork>[] = [
		{ icon: Pencil, label: 'Editar', onClick: (extra) => openExtraModal(extra) },
		{
			icon: Trash2,
			label: 'Remover',
			tone: 'danger',
			onClick: (extra) => setExtraToDelete(extra),
		},
	];

	return (
		<main className={styles.page}>
			<button
				type="button"
				onClick={() => router.push(serviceId ? `/services/${serviceId}` : '/services')}
				className={styles.backButton}
			>
				<ArrowLeft size={15} />
				Voltar para Serviço
			</button>

			<PageHeader
				title={work ? work.name.toUpperCase() : `TAREFA ${workId.slice(0, 8)}`}
				subtitle={work?.description || 'Detalhes da tarefa'}
			/>

			<div className={styles.summaryGrid}>
				{tabs.map((tab) => (
					<button
						key={tab.id}
						type="button"
						onClick={() => setActiveTab(tab.id)}
						className={`${styles.summaryCard} ${
							activeTab === tab.id ? styles.summaryCardActive : ''
						}`}
					>
						<span className={styles.summaryLabel}>{tab.label}</span>
						<span className={styles.summaryValue}>{formatCurrency(tab.total)}</span>
					</button>
				))}
			</div>

			<div className={styles.panel}>
				<div className={styles.tabs}>
					{tabs.map((tab) => (
						<button
							key={tab.id}
							type="button"
							onClick={() => setActiveTab(tab.id)}
							className={`${styles.tabButton} ${
								activeTab === tab.id ? styles.tabButtonActive : ''
							}`}
						>
							{tab.label}
						</button>
					))}
				</div>

				<div className={styles.panelHeader}>
					{activeTab === 'employees' && (
						<Button onClick={() => openEmployeeModal()} icon={Plus} text="Registrar empregado" />
					)}
					{activeTab === 'materials' && (
						<div className={styles.panelActions}>
							<Button
								onClick={() => setShowCadImporter(true)}
								icon={Upload}
								text="Importar CAD"
								backgroundColor="secondary"
							/>
							<Button onClick={() => openMaterialModal()} icon={Plus} text="Registrar material" />
						</div>
					)}
					{activeTab === 'extras' && (
						<Button onClick={() => openExtraModal()} icon={Plus} text="Registrar custo extra" />
					)}
				</div>

				<div className={styles.tableArea}>
					{activeTab === 'employees' && (
						<>
							<Table<EmployeeWorkAllocation>
								data={work?.allocations ?? []}
								columns={employeeColumns}
								actions={employeeActions}
								isLoading={isLoading}
								rowKey={(allocation) => allocation.id}
								searchPlaceholder="Buscar empregado..."
								emptyText="Nenhum empregado alocado."
							/>
							<TotalRow label="TOTAL EMPREGADOS" value={formatCurrency(totalEmployees)} />
						</>
					)}
					{activeTab === 'materials' && (
						<>
							<Table<MaterialWork>
								data={work?.materials ?? []}
								columns={materialColumns}
								actions={materialActions}
								isLoading={isLoading}
								rowKey={(material) => material.id}
								searchPlaceholder="Buscar material..."
								emptyText="Nenhum material encontrado."
							/>
							<TotalRow label="TOTAL MATERIAIS" value={formatCurrency(totalMaterials)} />
						</>
					)}
					{activeTab === 'extras' && (
						<>
							<Table<ExtraCostWork>
								data={work?.extraCosts ?? []}
								columns={extraColumns}
								actions={extraActions}
								isLoading={isLoading}
								rowKey={(extraCost) => extraCost.id}
								searchPlaceholder="Buscar custo extra..."
								emptyText="Nenhum custo extra encontrado."
							/>
							<TotalRow label="TOTAL CUSTOS EXTRAS" value={formatCurrency(totalExtras)} />
						</>
					)}
				</div>
			</div>

			<div className={styles.grandTotal}>
				<span className={styles.grandTotalLabel}>TOTAL GERAL DA TAREFA</span>
				<span className={styles.grandTotalValue}>
					{formatCurrency(totalEmployees + totalMaterials + totalExtras)}
				</span>
			</div>

			<Modal
				isOpen={showCadImporter}
				onClose={() => setShowCadImporter(false)}
				title="Importar materiais do CAD"
				description="Revise os itens extraídos antes de adicioná-los à tarefa."
				size="xl"
				hideFooter
				closeOnBackdropClick={!isImportingCad}
			>
				<CadMaterialProcessor
					onApprove={handleImportCadMaterials}
					isApproving={isImportingCad}
					approveLabel="Adicionar à tarefa"
				/>
			</Modal>

			<Modal
				isOpen={showEmployeeModal}
				onClose={() => {
					if (!isEmployeeSaving) setShowEmployeeModal(false);
				}}
				title={editingEmployee ? 'Editar empregado' : 'Registrar empregado'}
				description="Defina o empregado e os valores da alocação."
				size="lg"
				onBack={() => setShowEmployeeModal(false)}
				backLabel="Cancelar"
				onContinue={handleSaveEmployee}
				continueLabel="Salvar"
				isContinueLoading={isEmployeeSaving}
				closeOnBackdropClick={!isEmployeeSaving}
			>
				<div className={styles.formGrid}>
					<Field label="*Empregado" error={employeeError}>
						<select
							value={employeeForm.employeeId}
							onChange={(event) => handleEmployeeSelection(event.target.value)}
							className={styles.input}
						>
							<option value="">Selecione...</option>
							{employees.map((employee) => (
								<option key={employee.id} value={employee.id}>
									{employee.name}
								</option>
							))}
						</select>
					</Field>
					<Field label="Horas">
						<input
							type="number"
							min="0"
							step="0.01"
							value={employeeForm.estimatedHours}
							onChange={(event) =>
								setEmployeeForm((current) => ({
									...current,
									estimatedHours: event.target.value,
								}))
							}
							className={styles.input}
						/>
					</Field>
					<Field label="Valor/Hora">
						<input
							type="number"
							min="0"
							step="0.01"
							value={employeeForm.hourlyRate}
							onChange={(event) =>
								setEmployeeForm((current) => ({
									...current,
									hourlyRate: event.target.value,
								}))
							}
							className={styles.input}
						/>
					</Field>
				</div>
			</Modal>

			<Modal
				isOpen={showMaterialModal}
				onClose={() => {
					if (!isMaterialSaving) setShowMaterialModal(false);
				}}
				title={editingMaterial ? 'Editar material' : 'Registrar material'}
				description="Defina os dados do material."
				size="lg"
				onBack={() => setShowMaterialModal(false)}
				backLabel="Cancelar"
				onContinue={handleSaveMaterial}
				continueLabel="Salvar"
				isContinueLoading={isMaterialSaving}
				closeOnBackdropClick={!isMaterialSaving}
			>
				<div className={styles.formGrid}>
					<Field label="*Material" error={materialError}>
						<input
							value={materialForm.name}
							onChange={(event) =>
								setMaterialForm((current) => ({ ...current, name: event.target.value }))
							}
							className={styles.input}
						/>
					</Field>
					<Field label="Descrição">
						<input
							value={materialForm.description}
							onChange={(event) =>
								setMaterialForm((current) => ({
									...current,
									description: event.target.value,
								}))
							}
							className={styles.input}
						/>
					</Field>
					<Field label="Unidade">
						<input
							value={materialForm.unit}
							onChange={(event) =>
								setMaterialForm((current) => ({ ...current, unit: event.target.value }))
							}
							className={styles.input}
						/>
					</Field>
					<Field label="Valor Unit.">
						<input
							type="number"
							min="0"
							step="0.01"
							value={materialForm.unitValue}
							onChange={(event) =>
								setMaterialForm((current) => ({
									...current,
									unitValue: event.target.value,
								}))
							}
							className={styles.input}
						/>
					</Field>
					<Field label="Quantidade">
						<input
							type="number"
							min="0"
							step="1"
							value={materialForm.quantity}
							onChange={(event) =>
								setMaterialForm((current) => ({
									...current,
									quantity: event.target.value,
								}))
							}
							className={styles.input}
						/>
					</Field>
				</div>
			</Modal>

			<Modal
				isOpen={showExtraModal}
				onClose={() => {
					if (!isExtraSaving) setShowExtraModal(false);
				}}
				title={editingExtra ? 'Editar custo extra' : 'Registrar custo extra'}
				description="Defina a descrição e o valor do custo extra."
				size="lg"
				onBack={() => setShowExtraModal(false)}
				backLabel="Cancelar"
				onContinue={handleSaveExtra}
				continueLabel="Salvar"
				isContinueLoading={isExtraSaving}
				closeOnBackdropClick={!isExtraSaving}
			>
				<div className={styles.formGrid}>
					<Field label="*Descrição" error={extraError} className={styles.spanTwo}>
						<input
							value={extraForm.description}
							onChange={(event) =>
								setExtraForm((current) => ({
									...current,
									description: event.target.value,
								}))
							}
							className={styles.input}
						/>
					</Field>
					<Field label="Valor">
						<input
							type="number"
							min="0"
							step="0.01"
							value={extraForm.value}
							onChange={(event) =>
								setExtraForm((current) => ({ ...current, value: event.target.value }))
							}
							className={styles.input}
						/>
					</Field>
				</div>
			</Modal>

			<DeleteModal
				isOpen={employeeToDelete !== null}
				title="Remover empregado"
				description={
					employeeToDelete
						? `Tem certeza que deseja remover "${userNameById.get(employeeToDelete.employeeId) ?? 'Empregado'}" desta tarefa?`
						: undefined
				}
				isLoading={deallocateEmployeeMutation.isPending}
				onClose={() => setEmployeeToDelete(null)}
				onConfirm={() => {
					if (!employeeToDelete) return;
					deallocateEmployeeMutation.mutate(employeeToDelete.employeeId, {
						onSuccess: () => setEmployeeToDelete(null),
					});
				}}
			/>
			<DeleteModal
				isOpen={materialToDelete !== null}
				title="Remover material"
				description={
					materialToDelete
						? `Tem certeza que deseja remover "${materialToDelete.name}"?`
						: undefined
				}
				isLoading={deleteMaterialMutation.isPending}
				onClose={() => setMaterialToDelete(null)}
				onConfirm={() => {
					if (!materialToDelete) return;
					deleteMaterialMutation.mutate(materialToDelete.id, {
						onSuccess: () => setMaterialToDelete(null),
					});
				}}
			/>
			<DeleteModal
				isOpen={extraToDelete !== null}
				title="Remover custo extra"
				description={
					extraToDelete
						? `Tem certeza que deseja remover "${extraToDelete.description}"?`
						: undefined
				}
				isLoading={deleteExtraMutation.isPending}
				onClose={() => setExtraToDelete(null)}
				onConfirm={() => {
					if (!extraToDelete) return;
					deleteExtraMutation.mutate(extraToDelete.id, {
						onSuccess: () => setExtraToDelete(null),
					});
				}}
			/>
		</main>
	);
}

function Field({
	label,
	error,
	children,
	className,
}: {
	label: string;
	error?: string;
	children: React.ReactNode;
	className?: string;
}) {
	return (
		<div className={[styles.field, className].filter(Boolean).join(' ')}>
			<label className={styles.fieldLabel}>{label}</label>
			{children}
			{error && <span className={styles.fieldError}>{error}</span>}
		</div>
	);
}

function TotalRow({ label, value }: { label: string; value: string }) {
	return (
		<div className={styles.totalRow}>
			<span className={styles.totalLabel}>{label}</span>
			<span className={styles.totalValue}>{value}</span>
		</div>
	);
}

function DeleteModal({
	isOpen,
	title,
	description,
	isLoading,
	onClose,
	onConfirm,
}: {
	isOpen: boolean;
	title: string;
	description?: string;
	isLoading: boolean;
	onClose: () => void;
	onConfirm: () => void;
}) {
	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title={title}
			description={description}
			size="md"
			hideFooter
			closeOnBackdropClick={!isLoading}
		>
			<div className={styles.modalActions}>
				<Button
					text="Cancelar"
					backgroundColor="ghost"
					onClick={onClose}
					disabled={isLoading}
				/>
				<Button
					text="Remover"
					backgroundColor="danger"
					onClick={onConfirm}
					isLoading={isLoading}
				/>
			</div>
		</Modal>
	);
}
