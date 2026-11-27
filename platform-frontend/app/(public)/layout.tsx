import Link from 'next/link';
import styles from './layout.module.scss';
import ThemeToggle from '../(private)/_components/TopNav/ThemeToggle';

export default function PublicLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className={styles.shell}>
			<header className={styles.topbar}>
				<div className={styles.topbarInner}>
					<Link href="/" className={styles.brand}>
						Derivada
					</Link>
					<div className={styles.topbarActions}>
						<a href="mailto:suporte@derivada.com" className={styles.support}>
							Support
						</a>
						<ThemeToggle />
					</div>
				</div>
			</header>

			<main className={styles.main}>{children}</main>

			<footer className={styles.footer}>
				<div className={styles.footerInner}>
					<Link href="/" className={styles.brand}>
						Derivada
					</Link>
					<nav className={styles.footerLinks}>
						<a href="#">Privacy Policy</a>
						<a href="#">Terms of Service</a>
						<a href="#">Contact Support</a>
					</nav>
					<span className={styles.copy}>
						© {new Date().getFullYear()} Derivada Electrical Services. All
						rights reserved.
					</span>
				</div>
			</footer>
		</div>
	);
}

