import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import styles from '../auth.module.scss';

export default function NotFoundPage() {
	return (
		<div className={styles.card}>
			<div className={styles.heading}>
				<h1 className={styles.title}>404 — Página Não Encontrada</h1>
				<p className={styles.subtitle}>
					A página que você procura não existe ou foi movida.
				</p>
			</div>

			<Link href="/dashboard" className={styles.primary}>
				Voltar ao painel <ArrowRight />
			</Link>

			<hr className={styles.divider} />

			<div className={styles.trust}>
				<ShieldCheck /> Ambiente 100% Seguro
			</div>
		</div>
	);
}
