'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import styles from './NavBar.module.scss';

export interface NavBarItem {
	label: string;
	href: string;
	exact?: boolean;
}

interface NavBarProps {
	brand: string;
	brandHref: string;
	items: NavBarItem[];
	actions?: ReactNode;
	className?: string;
}

const MOBILE_QUERY = '(max-width: 720px)';

const subscribeMobileQuery = (callback: () => void) => {
	const mediaQuery = window.matchMedia(MOBILE_QUERY);
	mediaQuery.addEventListener('change', callback);
	return () => mediaQuery.removeEventListener('change', callback);
};

const getMobileSnapshot = () => window.matchMedia(MOBILE_QUERY).matches;
const getMobileServerSnapshot = () => false;

const cx = (...classes: Array<string | false | null | undefined>) =>
	classes.filter(Boolean).join(' ');

function isItemActive(
	pathname: string,
	item: NavBarItem,
) {
	return item.exact
		? pathname === item.href
		: pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function NavBar({ brand, brandHref, items, actions, className }: NavBarProps) {
	const pathname = usePathname();
	const isMobile = useSyncExternalStore(
		subscribeMobileQuery,
		getMobileSnapshot,
		getMobileServerSnapshot,
	);
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [lastPathname, setLastPathname] = useState(pathname);

	if (pathname !== lastPathname) {
		setLastPathname(pathname);
		if (sidebarOpen) setSidebarOpen(false);
	}

	useEffect(() => {
		if (!sidebarOpen) return;

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setSidebarOpen(false);
		};

		document.addEventListener('keydown', handleKeyDown);

		return () => {
			document.body.style.overflow = previousOverflow;
			document.removeEventListener('keydown', handleKeyDown);
		};
	}, [sidebarOpen]);

	const openSidebar = () => setSidebarOpen(true);
	const closeSidebar = () => setSidebarOpen(false);

	const navLinks = items.map((item) => {
		const active = isItemActive(pathname, item);

		return (
			<Link
				key={item.href}
				href={item.href}
				className={cx(styles.navLink, active && styles.navLinkActive)}
				aria-current={active ? 'page' : undefined}
				onClick={closeSidebar}
			>
				{item.label}
			</Link>
		);
	});

	const sidebarLinks = items.map((item) => {
		const active = isItemActive(pathname, item);

		return (
			<Link
				key={item.href}
				href={item.href}
				className={cx(styles.sidebarLink, active && styles.sidebarLinkActive)}
				aria-current={active ? 'page' : undefined}
				onClick={closeSidebar}
			>
				{item.label}
			</Link>
		);
	});

	const sidebar =
		isMobile && typeof document !== 'undefined'
			? createPortal(
					<>
						<button
							type="button"
							className={cx(styles.backdrop, sidebarOpen && styles.backdropOpen)}
							onClick={closeSidebar}
							aria-label="Fechar menu"
							tabIndex={sidebarOpen ? 0 : -1}
						/>
						<aside
							className={cx(styles.sidebar, sidebarOpen && styles.sidebarOpen)}
							aria-hidden={!sidebarOpen}
							aria-modal="true"
							role="dialog"
							aria-label="Menu de navegação"
						>
							<div className={styles.sidebarHeader}>
								<Link
									href={brandHref}
									className={styles.sidebarBrand}
									onClick={closeSidebar}
								>
									{brand}
								</Link>
								<button
									type="button"
									className={styles.closeBtn}
									onClick={closeSidebar}
									aria-label="Fechar menu"
								>
									<X size={20} />
								</button>
							</div>

							<nav
								className={styles.sidebarNav}
								aria-label="Navegação principal"
							>
								{sidebarLinks}
							</nav>

							{actions && (
								<div className={styles.sidebarFooter}>{actions}</div>
							)}
						</aside>
					</>,
					document.body,
				)
			: null;

	return (
		<header className={cx(styles.bar, className)}>
			<div className={styles.inner}>
				{isMobile && (
					<button
						type="button"
						className={styles.menuBtn}
						onClick={openSidebar}
						aria-label="Abrir menu"
						aria-expanded={sidebarOpen}
					>
						<Menu size={22} />
					</button>
				)}

				<Link href={brandHref} className={styles.brand}>
					{brand}
				</Link>

				<nav className={styles.nav} aria-label="Navegação principal">
					{navLinks}
				</nav>

				{actions && !isMobile && (
					<div className={styles.actions}>{actions}</div>
				)}
			</div>

			{sidebar}
		</header>
	);
}
