'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Button, NavBar } from '@/app/_components/ui';
import { useLogout } from '@/lib/hooks/user';
import { useSession } from '@/lib/hooks/auth';
import styles from './TopNav.module.scss';
import ThemeToggle from './ThemeToggle';

interface NavItem {
	label: string;
	href: string;
	exact?: boolean;
	userOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
	{ label: 'Início', href: '/dashboard', exact: true },
	// Employer-only: managing employees requires a user session.
	{ label: 'Empregados', href: '/employees', userOnly: true },
	{ label: 'Clientes', href: '/customers' },
	{ label: 'Serviços', href: '/services' },
];

const CONTEXT_LABEL = {
	user: 'Empresa',
	employee: 'Colaborador',
} as const;

export default function TopNav() {
	const router = useRouter();
	const session = useSession();
	const { mutate: logout, isPending } = useLogout();

	const isEmployee = session?.ctx === 'employee';
	const loginPath = isEmployee ? '/employee/login' : '/login';

	const items = NAV_ITEMS.filter(
		(item) => !(item.userOnly && isEmployee),
	).map((item) => ({ label: item.label, href: item.href, exact: item.exact }));

	const onLogout = () => {
		logout(undefined, {
			onSettled: () => router.replace(loginPath),
		});
	};

	return (
		<div className={styles.root}>
			<NavBar
				brand="Derivada"
				brandHref="/dashboard"
				items={items}
				className={styles.navCustom}
				actions={
					<>
						{session && (
							<div className={styles.session}>
								<span className={styles.sessionName}>{session.name}</span>
								<span className={styles.sessionContext}>
									{CONTEXT_LABEL[session.ctx]}
								</span>
							</div>
						)}

						{/* O seletor de tema fica antes do botão de sair */}
						<ThemeToggle />

						<Button
							text="Sair"
							backgroundColor="ghost"
							icon={LogOut}
							isLoading={isPending}
							onClick={onLogout}
							className={styles.logoutBtn}
							aria-label="Sair"
							title="Sair"
						/>
					</>
				}
			/>
		</div>
	);
}
