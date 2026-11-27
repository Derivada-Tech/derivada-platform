'use client';

import { useEffect, useSyncExternalStore } from 'react';
import {
	ArrowRight,
	Bolt,
	Briefcase,
	Layers,
	TrendingUp,
	Users,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { getToken } from '@/lib/api';
import { getUserFromToken, isTokenExpired } from '@/lib/utils/jwt';
import { StatusBadge, Table } from '@/app/_components/ui';
import type { TableColumn } from '@/app/_components/ui';
import { useEmployees } from '@/lib/hooks/employee';
import { useServices } from '@/lib/hooks/service';
import { useWorks } from '@/lib/hooks/work';
import type { Service, ServiceStatus } from '@/lib/types/service';
import type { Work } from '@/lib/types/work';
import styles from './dashboard.module.scss';

const subscribe = () => () => {};
const readToken = () => getToken();
const readServerToken = () => null;

const STATUS_MAP: Record<
	ServiceStatus,
	{ label: string; tone: 'warning' | 'info' | 'success' | 'danger' }
> = {
	pending: { label: 'Pendente', tone: 'warning' },
	in_progress: { label: 'Em Andamento', tone: 'info' },
	completed: { label: 'Concluído', tone: 'success' },
	cancelled: { label: 'Cancelado', tone: 'danger' },
};

function formatCurrency(value: number) {
	return value.toLocaleString('pt-BR', {
		style: 'currency',
		currency: 'BRL',
	});
}

function getWorkTotal(work: Work) {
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

export default function DashboardPage() {
	const router = useRouter();
	const token = useSyncExternalStore(subscribe, readToken, readServerToken);
	const tokenValid = token !== null && !isTokenExpired(token);
	const user = tokenValid ? getUserFromToken(token) : null;

	const { data: employees = [] } = useEmployees();
	const { data: services = [] } = useServices();
	const { data: works = [] } = useWorks();

	useEffect(() => {
		if (token === null) return;
		if (!tokenValid) router.replace('/login');
	}, [router, token, tokenValid]);

	if (!tokenValid) {
		return null;
	}

	const totalRevenue = works.reduce((acc, work) => acc + getWorkTotal(work), 0);

	const metrics = [
		{
			label: 'Empregados Cadastrados',
			value: employees.length.toString(),
			Icon: Users,
		},
		{
			label: 'Serviços Ativos',
			value: services.length.toString(),
			Icon: Briefcase,
		},
		{ label: 'Tarefas', value: works.length.toString(), Icon: Layers },
		{
			label: 'Receita do Mês',
			value: formatCurrency(totalRevenue),
			Icon: TrendingUp,
		},
	];

	const recentServices = [...services].slice(-5).reverse();

	const recentColumns: TableColumn<Service>[] = [
		{
			key: 'name',
			header: 'Título',
			accessor: (s) => (
				<button
					type="button"
					className={styles.titleLink}
					onClick={() => router.push(`/services/${s.id}`)}
				>
					{s.name}
				</button>
			),
		},
		{
			key: 'customer',
			header: 'Cliente',
			accessor: (s) => (
				<span className={styles.muted}>{s.customer?.name || '—'}</span>
			),
		},
		{
			key: 'status',
			header: 'Status',
			accessor: (s) => {
				const config = STATUS_MAP[s.status] ?? STATUS_MAP.pending;
				return <StatusBadge text={config.label} tone={config.tone} />;
			},
		},
		{
			key: 'works',
			header: 'Tarefas',
			accessor: (s) => (
				<span className={styles.muted}>{s.works?.length ?? 0}</span>
			),
		},
		{
			key: 'total',
			header: 'Total',
			accessor: (s) => (
				<span className={styles.value}>{formatCurrency(getServiceTotal(s))}</span>
			),
		},
	];

	return (
		<div className={styles.page}>
			<header className={styles.header}>
				<h1 className={styles.title}>
					<span className={styles.bolt}>
						<Bolt width={28} height={28} />
					</span>
					Painel de Controle
				</h1>
				<p className={styles.subtitle}>
					{user?.name
						? `Bem-vindo, ${user.name} — sistema Derivada Serviços Elétricos`
						: 'Bem-vindo ao sistema Derivada Serviços Elétricos'}
				</p>
			</header>

			<section className={styles.metrics}>
				{metrics.map(({ label, value, Icon }) => (
					<article key={label} className={styles.metricCard}>
						<div className={styles.metricHead}>
							<span className={styles.metricLabel}>{label}</span>
							<span className={styles.metricIcon}>
								<Icon />
							</span>
						</div>
						<span className={styles.metricValue}>{value}</span>
					</article>
				))}
			</section>

			<section className={styles.grid}>
				<article className={styles.card}>
					<header className={styles.cardHeader}>
						<h2 className={styles.cardTitle}>Serviços Recentes</h2>
						<button
							className={styles.cardLink}
							onClick={() => router.push('/services')}
						>
							Ver todos <ArrowRight width={14} height={14} />
						</button>
					</header>

					<Table<Service>
						data={recentServices}
						columns={recentColumns}
						rowKey={(s) => s.id}
						searchable={false}
						pageSize={recentServices.length}
					/>
				</article>

				<aside className={styles.card}>
					<h2 className={styles.cardTitle}>Acesso Rápido</h2>
					<div className={styles.actions}>
						<button
							className={`${styles.actionBtn} ${styles.actionPrimary}`}
							onClick={() => router.push('/employees')}
						>
							<span>Cadastrar Empregado</span>
							<ArrowRight width={16} height={16} />
						</button>
						<button
							className={`${styles.actionBtn} ${styles.actionTertiary}`}
							onClick={() => router.push('/services')}
						>
							<span>Novo Serviço</span>
							<ArrowRight width={16} height={16} />
						</button>
					</div>

					<div className={styles.legend}>
						<span className={styles.legendTitle}>Legenda de Status</span>
						<ul className={styles.legendList}>
							<li>
								<span
									className={`${styles.legendDot} ${styles['chip-in_progress']}`}
								/>
								Em Andamento
							</li>
							<li>
								<span className={`${styles.legendDot} ${styles['chip-completed']}`} />
								Concluído
							</li>
							<li>
								<span className={`${styles.legendDot} ${styles['chip-pending']}`} />
								Pendente
							</li>
							<li>
								<span className={`${styles.legendDot} ${styles['chip-cancelled']}`} />
								Cancelado
							</li>
						</ul>
					</div>
				</aside>
			</section>
		</div>
	);
}
