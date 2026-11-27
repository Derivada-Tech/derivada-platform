'use client';

import { useMemo, useState } from 'react';
import {
	ArrowLeft,
	Layers,
	Pencil,
	Plus,
	Trash2,
	Upload,
	Users,
} from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button, Modal, Table } from '@/app/_components/ui';
import type { TableAction, TableColumn } from '@/app/_components/ui';
import { PageHeader } from '../../_components/PageHeader';
import { CadMaterialProcessor } from '../../works/[id]/components';
import type { ApprovedCadMaterial } from '../../works/[id]/components';
import {
	useCreateWorkForService,
	useDeleteWorkFromService,
	useService,
} from '@/lib/hooks/service';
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
	useUpdateWork,
} from '@/lib/hooks/work';
import type {
	EmployeeWorkAllocation,
	ExtraCostWork,
	MaterialWork,
	Work,
	WorkPayload,
} from '@/lib/types/work';
import styles from './page.module.scss';

type TabId = 'employees' | 'materials' | 'extras';

const emptyTaskForm = { titulo: '', descricao: '' };
const emptyEmployeeForm = { employeeId: '', estimatedHours: '', hourlyRate: '' };
const emptyMaterialForm = {
	name: '',
	description: '',
	unit: '',
	unitValue: '',
	quantity: '',
};
const emptyExtraForm = { description: '', value: '' };

function formatCurrency(value: number) {
	return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatNumber(value: number) {
	return value.toLocaleString('pt-BR', {
		minimumFractionDigits: 0,
		maximumFractionDigits: 2,
	});
}

function employeesTotal(work: Pick<Work, 'allocations'>) {
	return work.allocations.reduce(
		(total, a) => total + a.estimatedHours * a.hourlyRate,
		0,
	);
}
function materialsTotal(work: Pick<Work, 'materials'>) {
	return work.materials.reduce((total, m) => total + m.unitValue * m.quantity, 0);
}
function extrasTotal(work: Pick<Work, 'extraCosts'>) {
	return work.extraCosts.reduce((total, e) => total + e.value, 0);
}
function getWorkTotal(work: Work) {
	return employeesTotal(work) + materialsTotal(work) + extrasTotal(work);
}

export default function ServiceWorkspacePage() {
	const params = useParams<{ id: string }>();
	const router = useRouter();
	const serviceId = params?.id ?? '';
	const { data: service, isLoading } = useService(serviceId);
	const { data: employees = [] } = useEmployees();

	const works = useMemo(() => service?.works ?? [], [service]);

	// ── Selection (derived, never stored stale) ───────────────────────────
	const [selectedWorkId, setSelectedWorkId] = useState<string | null>(null);
	const effectiveWorkId =
		selectedWorkId && works.some((w) => w.id === selectedWorkId)
			? selectedWorkId
			: (works[0]?.id ?? '');
	const selectedWork = works.find((w) => w.id === effectiveWorkId) ?? null;

	// ── Task mutations ────────────────────────────────────────────────────
	const createWorkMutation = useCreateWorkForService(serviceId);
	const updateWorkMutation = useUpdateWork();
	const deleteWorkMutation = useDeleteWorkFromService(serviceId);

	// ── Item mutations (scoped to the selected task) ──────────────────────
	const addMaterialMutation = useAddMaterialToWork(effectiveWorkId);
	const updateMaterialMutation = useUpdateMaterialFromWork(effectiveWorkId);
	const deleteMaterialMutation = useDeleteMaterialFromWork(effectiveWorkId);
	const addExtraMutation = useAddExtraCostToWork(effectiveWorkId);
	const updateExtraMutation = useUpdateExtraCostFromWork(effectiveWorkId);
	const deleteExtraMutation = useDeleteExtraCostFromWork(effectiveWorkId);
	const allocateEmployeeMutation = useAllocateEmployeeToWork(effectiveWorkId);
	const updateEmployeeMutation = useUpdateEmployeeFromWork(effectiveWorkId);
	const deallocateEmployeeMutation = useDeallocateEmployeeFromWork(effectiveWorkId);

	// ── UI state ──────────────────────────────────────────────────────────
	const [activeTab, setActiveTab] = useState<TabId>('employees');

	const [showTaskForm, setShowTaskForm] = useState(false);
	const [taskEditId, setTaskEditId] = useState<string | null>(null);
	const [taskToDelete, setTaskToDelete] = useState<Work | null>(null);
	const [taskForm, setTaskForm] = useState({ ...emptyTaskForm });
	const [taskError, setTaskError] = useState('');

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
		() => new Map(employees.map((e) => [e.id, e.name])),
		[employees],
	);
	const userHourlyRateById = useMemo(
		() => new Map(employees.map((e) => [e.id, e.hourlyRate ?? 0])),
		[employees],
	);

	// ── Derived totals ────────────────────────────────────────────────────
	const totalEmployees = selectedWork ? employeesTotal(selectedWork) : 0;
	const totalMaterials = selectedWork ? materialsTotal(selectedWork) : 0;
	const totalExtras = selectedWork ? extrasTotal(selectedWork) : 0;
	const serviceTotal = works.reduce((total, w) => total + getWorkTotal(w), 0);
	const serviceEmployees = works.reduce((total, w) => total + w.allocations.length, 0);

	const isTaskSaving =
		createWorkMutation.isPending || updateWorkMutation.isPending;
	const isEmployeeSaving =
		allocateEmployeeMutation.isPending || updateEmployeeMutation.isPending;
	const isMaterialSaving =
		addMaterialMutation.isPending || updateMaterialMutation.isPending || isImportingCad;
	const isExtraSaving = addExtraMutation.isPending || updateExtraMutation.isPending;

	// ── Task handlers ─────────────────────────────────────────────────────
	const openTaskCreate = () => {
		setTaskEditId(null);
		setTaskForm({ ...emptyTaskForm });
		setTaskError('');
		setShowTaskForm(true);
	};

	const openTaskEdit = (work: Work) => {
		setTaskEditId(work.id);
		setTaskForm({ titulo: work.name, descricao: work.description });
		setTaskError('');
		setShowTaskForm(true);
	};

	const resetTaskForm = () => {
		setShowTaskForm(false);
		setTaskEditId(null);
		setTaskForm({ ...emptyTaskForm });
		setTaskError('');
	};

	const handleSaveTask = () => {
		if (!taskForm.titulo.trim()) {
			setTaskError('Obrigatório');
			return;
		}
		const payload: WorkPayload = {
			name: taskForm.titulo.trim(),
			description: taskForm.descricao.trim(),
		};

		if (taskEditId) {
			updateWorkMutation.mutate(
				{ id: taskEditId, data: payload },
				{ onSuccess: resetTaskForm },
			);
			return;
		}
		createWorkMutation.mutate(payload, { onSuccess: resetTaskForm });
	};

	const handleConfirmDeleteTask = () => {
		if (!taskToDelete) return;
		deleteWorkMutation.mutate(taskToDelete.id, {
			onSuccess: () => {
				if (taskToDelete.id === selectedWorkId) setSelectedWorkId(null);
				setTaskToDelete(null);
			},
		});
	};

	// ── Item handlers ─────────────────────────────────────────────────────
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
				? { description: extra.description, value: extra.value.toString() }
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
		if (!effectiveWorkId) {
			toast.error('Selecione uma tarefa antes de importar materiais.');
			return;
		}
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

	// ── Columns ───────────────────────────────────────────────────────────
	const employeeColumns: TableColumn<EmployeeWorkAllocation>[] = [
		{
			key: 'employeeId',
			header: 'Empregado',
			sortable: true,
			filterable: true,
			accessor: (a) => userNameById.get(a.employeeId) ?? a.employeeId,
			searchValue: (a) => userNameById.get(a.employeeId) ?? a.employeeId,
			sortValue: (a) => userNameById.get(a.employeeId) ?? a.employeeId,
		},
		{
			key: 'estimatedHours',
			header: 'Horas',
			sortable: true,
			accessor: (a) => `${formatNumber(a.estimatedHours)}h`,
			sortValue: (a) => a.estimatedHours,
		},
		{
			key: 'hourlyRate',
			header: 'Valor/Hora',
			sortable: true,
			accessor: (a) => formatCurrency(a.hourlyRate),
			sortValue: (a) => a.hourlyRate,
		},
		{
			key: 'total',
			header: 'Total',
			sortable: true,
			accessor: (a) => formatCurrency(a.estimatedHours * a.hourlyRate),
			sortValue: (a) => a.estimatedHours * a.hourlyRate,
		},
	];

	const materialColumns: TableColumn<MaterialWork>[] = [
		{ key: 'name', header: 'Material', sortable: true, filterable: true },
		{
			key: 'description',
			header: 'Descrição',
			accessor: (m) => m.description || '—',
			searchValue: (m) => m.description,
		},
		{
			key: 'unit',
			header: 'Unidade',
			sortable: true,
			accessor: (m) => m.unit || '—',
			sortValue: (m) => m.unit,
		},
		{ key: 'quantity', header: 'Quantidade', sortable: true, sortValue: (m) => m.quantity },
		{
			key: 'unitValue',
			header: 'Valor Unit.',
			sortable: true,
			accessor: (m) => formatCurrency(m.unitValue),
			sortValue: (m) => m.unitValue,
		},
		{
			key: 'total',
			header: 'Total',
			sortable: true,
			accessor: (m) => formatCurrency(m.unitValue * m.quantity),
			sortValue: (m) => m.unitValue * m.quantity,
		},
	];

	const extraColumns: TableColumn<ExtraCostWork>[] = [
		{ key: 'description', header: 'Descrição', sortable: true, filterable: true },
		{
			key: 'value',
			header: 'Valor',
			sortable: true,
			accessor: (e) => formatCurrency(e.value),
			sortValue: (e) => e.value,
		},
	];

	const employeeActions: TableAction<EmployeeWorkAllocation>[] = [
		{ icon: Pencil, label: 'Editar', onClick: (a) => openEmployeeModal(a) },
		{ icon: Trash2, label: 'Remover', tone: 'danger', onClick: (a) => setEmployeeToDelete(a) },
	];
	const materialActions: TableAction<MaterialWork>[] = [
		{ icon: Pencil, label: 'Editar', onClick: (m) => openMaterialModal(m) },
		{ icon: Trash2, label: 'Remover', tone: 'danger', onClick: (m) => setMaterialToDelete(m) },
	];
	const extraActions: TableAction<ExtraCostWork>[] = [
		{ icon: Pencil, label: 'Editar', onClick: (e) => openExtraModal(e) },
		{ icon: Trash2, label: 'Remover', tone: 'danger', onClick: (e) => setExtraToDelete(e) },
	];

	const tabs: Array<{ id: TabId; label: string; total: number }> = [
		{ id: 'employees', label: 'Empregados', total: totalEmployees },
		{ id: 'materials', label: 'Materiais', total: totalMaterials },
		{ id: 'extras', label: 'Custos Extras', total: totalExtras },
	];

	return (
		<main className={styles.page}>
			<button
				type="button"
				onClick={() => router.push('/services')}
				className={styles.backButton}
			>
				<ArrowLeft size={15} />
				Voltar para Serviços
			</button>

			<PageHeader
				title={service ? service.name.toUpperCase() : 'SERVIÇO'}
				subtitle={service?.description || 'Selecione uma tarefa para lançar empregados, materiais e custos.'}
			/>

			<div className={styles.serviceStats}>
				<Stat icon={<Layers size={14} />} label="Tarefas" value={String(works.length)} />
				<Stat icon={<Users size={14} />} label="Empregados" value={String(serviceEmployees)} />
				<Stat label="Valor Total" value={formatCurrency(serviceTotal)} accent />
			</div>

			<div className={styles.workspace}>
				{/* ── Left rail: task list ─────────────────────────── */}
				<aside className={styles.rail}>
					<div className={styles.railHeader}>
						<span className={styles.railTitle}>Tarefas</span>
						<button type="button" className={styles.railAdd} onClick={openTaskCreate}>
							<Plus size={14} />
							Nova
						</button>
					</div>

					<div className={styles.railList}>
						{isLoading && works.length === 0 ? (
							<>
								<div className={styles.railSkeleton} />
								<div className={styles.railSkeleton} />
								<div className={styles.railSkeleton} />
							</>
						) : works.length === 0 ? (
							<p className={styles.railEmpty}>Nenhuma tarefa ainda.</p>
						) : (
							works.map((work) => {
								const active = work.id === effectiveWorkId;
								return (
									<button
										key={work.id}
										type="button"
										onClick={() => setSelectedWorkId(work.id)}
										className={`${styles.taskItem} ${active ? styles.taskItemActive : ''}`}
									>
										<span className={styles.taskItemName}>{work.name}</span>
										<span className={styles.taskItemTotal}>
											{formatCurrency(getWorkTotal(work))}
										</span>
										<span className={styles.taskItemMeta}>
											{work.allocations.length} emp · {work.materials.length} mat ·{' '}
											{work.extraCosts.length} extra
										</span>
									</button>
								);
							})
						)}
					</div>
				</aside>

				{/* ── Right pane: selected task editor ─────────────── */}
				<section className={styles.editor}>
					{!selectedWork ? (
						<div className={styles.editorEmpty}>
							<Layers size={28} />
							<p>
								{works.length === 0
									? 'Crie a primeira tarefa para começar a lançar valores.'
									: 'Selecione uma tarefa à esquerda.'}
							</p>
							{works.length === 0 && (
								<Button onClick={openTaskCreate} icon={Plus} text="Nova tarefa" />
							)}
						</div>
					) : (
						<>
							<header className={styles.editorHead}>
								<div className={styles.editorHeadText}>
									<h2 className={styles.editorTitle}>{selectedWork.name}</h2>
									<p className={styles.editorSubtitle}>
										{selectedWork.description || 'Sem descrição'}
									</p>
								</div>
								<div className={styles.editorHeadActions}>
									<button
										type="button"
										className={styles.iconButton}
										onClick={() => openTaskEdit(selectedWork)}
										aria-label="Editar tarefa"
									>
										<Pencil size={15} />
									</button>
									<button
										type="button"
										className={`${styles.iconButton} ${styles.iconButtonDanger}`}
										onClick={() => setTaskToDelete(selectedWork)}
										aria-label="Remover tarefa"
									>
										<Trash2 size={15} />
									</button>
								</div>
							</header>

							<div className={styles.tabCards}>
								{tabs.map((tab) => (
									<button
										key={tab.id}
										type="button"
										onClick={() => setActiveTab(tab.id)}
										className={`${styles.tabCard} ${
											activeTab === tab.id ? styles.tabCardActive : ''
										}`}
									>
										<span className={styles.tabCardLabel}>{tab.label}</span>
										<span className={styles.tabCardValue}>{formatCurrency(tab.total)}</span>
									</button>
								))}
							</div>

							<div className={styles.tableArea}>
								{activeTab === 'employees' && (
									<Table<EmployeeWorkAllocation>
										data={selectedWork.allocations}
										columns={employeeColumns}
										actions={employeeActions}
										isLoading={isLoading}
										rowKey={(a) => a.id}
										searchPlaceholder="Buscar empregado..."
										emptyText="Nenhum empregado alocado."
										headerExtra={
											<Button onClick={() => openEmployeeModal()} icon={Plus} text="Registrar empregado" />
										}
									/>
								)}
								{activeTab === 'materials' && (
									<Table<MaterialWork>
										data={selectedWork.materials}
										columns={materialColumns}
										actions={materialActions}
										isLoading={isLoading}
										rowKey={(m) => m.id}
										searchPlaceholder="Buscar material..."
										emptyText="Nenhum material encontrado."
										headerExtra={
											<div className={styles.materialActions}>
												<Button
													onClick={() => setShowCadImporter(true)}
													icon={Upload}
													text="Importar CAD"
													backgroundColor="secondary"
												/>
												<Button
													onClick={() => openMaterialModal()}
													icon={Plus}
													text="Registrar material"
												/>
											</div>
										}
									/>
								)}
								{activeTab === 'extras' && (
									<Table<ExtraCostWork>
										data={selectedWork.extraCosts}
										columns={extraColumns}
										actions={extraActions}
										isLoading={isLoading}
										rowKey={(e) => e.id}
										searchPlaceholder="Buscar custo extra..."
										emptyText="Nenhum custo extra encontrado."
										headerExtra={
											<Button onClick={() => openExtraModal()} icon={Plus} text="Registrar custo extra" />
										}
									/>
								)}
							</div>

							<div className={styles.grandTotal}>
								<span className={styles.grandTotalLabel}>TOTAL GERAL DA TAREFA</span>
								<span className={styles.grandTotalValue}>
									{formatCurrency(totalEmployees + totalMaterials + totalExtras)}
								</span>
							</div>
						</>
					)}
				</section>
			</div>

			{/* ── Task modal ───────────────────────────────────── */}
			<Modal
				isOpen={showCadImporter}
				onClose={() => setShowCadImporter(false)}
				title="Importar materiais do CAD"
				description="Revise os itens extraídos antes de adicioná-los à tarefa selecionada."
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

			{/* ── Task modal ───────────────────────────────────── */}
			<Modal
				isOpen={showTaskForm}
				onClose={() => {
					if (!isTaskSaving) resetTaskForm();
				}}
				title={taskEditId ? 'Editar tarefa' : 'Cadastrar tarefa'}
				description="Defina os dados principais da tarefa."
				size="lg"
				onBack={() => {
					if (!isTaskSaving) resetTaskForm();
				}}
				backLabel="Cancelar"
				onContinue={handleSaveTask}
				continueLabel="Salvar"
				isContinueLoading={isTaskSaving}
				closeOnBackdropClick={!isTaskSaving}
			>
				<div className={styles.formBody}>
					<Field label="*Título" error={taskError}>
						<input
							value={taskForm.titulo}
							onChange={(e) => {
								setTaskForm((c) => ({ ...c, titulo: e.target.value }));
								if (taskError) setTaskError('');
							}}
							placeholder="Título da tarefa"
							className={`${styles.input} ${taskError ? styles.inputError : ''}`}
						/>
					</Field>
					<Field label="Descrição">
						<textarea
							value={taskForm.descricao}
							onChange={(e) => setTaskForm((c) => ({ ...c, descricao: e.target.value }))}
							placeholder="Descrição da tarefa..."
							className={styles.textarea}
						/>
					</Field>
				</div>
			</Modal>

			{/* ── Employee modal ───────────────────────────────── */}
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
							onChange={(e) => handleEmployeeSelection(e.target.value)}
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
							onChange={(e) =>
								setEmployeeForm((c) => ({ ...c, estimatedHours: e.target.value }))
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
							onChange={(e) =>
								setEmployeeForm((c) => ({ ...c, hourlyRate: e.target.value }))
							}
							className={styles.input}
						/>
					</Field>
				</div>
			</Modal>

			{/* ── Material modal ───────────────────────────────── */}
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
							onChange={(e) =>
								setMaterialForm((c) => ({ ...c, name: e.target.value }))
							}
							className={styles.input}
						/>
					</Field>
					<Field label="Descrição">
						<input
							value={materialForm.description}
							onChange={(e) =>
								setMaterialForm((c) => ({ ...c, description: e.target.value }))
							}
							className={styles.input}
						/>
					</Field>
					<Field label="Unidade">
						<input
							value={materialForm.unit}
							onChange={(e) =>
								setMaterialForm((c) => ({ ...c, unit: e.target.value }))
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
							onChange={(e) =>
								setMaterialForm((c) => ({ ...c, unitValue: e.target.value }))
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
							onChange={(e) =>
								setMaterialForm((c) => ({ ...c, quantity: e.target.value }))
							}
							className={styles.input}
						/>
					</Field>
				</div>
			</Modal>

			{/* ── Extra cost modal ─────────────────────────────── */}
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
							onChange={(e) =>
								setExtraForm((c) => ({ ...c, description: e.target.value }))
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
							onChange={(e) => setExtraForm((c) => ({ ...c, value: e.target.value }))}
							className={styles.input}
						/>
					</Field>
				</div>
			</Modal>

			{/* ── Delete confirmations ─────────────────────────── */}
			<DeleteModal
				isOpen={taskToDelete !== null}
				title="Remover tarefa"
				description={
					taskToDelete ? `Tem certeza que deseja remover "${taskToDelete.name}"?` : undefined
				}
				isLoading={deleteWorkMutation.isPending}
				onClose={() => setTaskToDelete(null)}
				onConfirm={handleConfirmDeleteTask}
			/>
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
					materialToDelete ? `Tem certeza que deseja remover "${materialToDelete.name}"?` : undefined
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
					extraToDelete ? `Tem certeza que deseja remover "${extraToDelete.description}"?` : undefined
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

function Stat({
	icon,
	label,
	value,
	accent,
}: {
	icon?: React.ReactNode;
	label: string;
	value: string;
	accent?: boolean;
}) {
	return (
		<div className={styles.statCard}>
			<span className={styles.statLabel}>
				{icon}
				{label}
			</span>
			<span className={`${styles.statValue} ${accent ? styles.statValueAccent : ''}`}>
				{value}
			</span>
		</div>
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
				<Button text="Cancelar" backgroundColor="ghost" onClick={onClose} disabled={isLoading} />
				<Button text="Remover" backgroundColor="danger" onClick={onConfirm} isLoading={isLoading} />
			</div>
		</Modal>
	);
}
