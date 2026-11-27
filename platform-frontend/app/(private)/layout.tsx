import TopNav from './_components/TopNav';
import styles from './layout.module.scss';

export default function PrivateLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<div className={styles.shell}>
			<TopNav />
			<main className={styles.main}>{children}</main>
		</div>
	);
}
