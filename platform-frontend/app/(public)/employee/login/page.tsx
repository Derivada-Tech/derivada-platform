'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, HardHat, Lock, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button, TextField } from '@/app/_components/ui';
import { useEmployeeLogin } from '@/lib/hooks/auth';
import { getApiErrorMessage } from '@/lib/utils/api-error';
import styles from '../../auth.module.scss';

export default function EmployeeLoginPage() {
	const router = useRouter();
	const { mutateAsync, isPending } = useEmployeeLogin();
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState<string | null>(null);

	const onSubmit = async (e: FormEvent) => {
		e.preventDefault();
		setError(null);

		try {
			await mutateAsync({ email, password });
			toast.success('Bem-vindo de volta!');
			router.replace('/dashboard');
		} catch (err) {
			const status = (err as { status?: number })?.status;
			if (status === 401) {
				setError(
					'E-mail ou senha incorretos. Se você acabou de ser cadastrado, ' +
						'talvez sua conta ainda não esteja ativada — use o link de ativação enviado pelo seu empregador.',
				);
			} else {
				setError(getApiErrorMessage(err, 'Não foi possível entrar.'));
			}
		}
	};

	return (
		<div className={styles.card}>
			<div className={styles.heading}>
				<h1 className={styles.title}>Acesso do Empregado</h1>
				<p className={styles.subtitle}>
					Entre com suas credenciais para acessar a plataforma da Derivada.
				</p>
			</div>

			{error && <div className={styles.alert}>{error}</div>}

			<form className={styles.form} onSubmit={onSubmit}>
				<TextField
					id="email"
					type="email"
					label="E-mail"
					icon={Mail}
					placeholder="nome@empresa.com.br"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					disabled={isPending}
					required
					autoComplete="email"
				/>

				<TextField
					id="password"
					type="password"
					label="Senha"
					icon={Lock}
					placeholder="••••••••"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					disabled={isPending}
					required
					autoComplete="current-password"
				/>

				<Button
					type="submit"
					text={isPending ? 'Entrando...' : 'Entrar'}
					icon={ArrowRight}
					iconPosition="right"
					isLoading={isPending}
					fullWidth
					size="lg"
					className={styles.submitAction}
				/>
			</form>

			<p className={styles.switchLine}>
				É um administrador?{' '}
				<Link href="/login" className={styles.switchLink}>
					Acessar como empresa
				</Link>
				.
			</p>

			<hr className={styles.divider} />

			<div className={styles.trust}>
				<HardHat /> Área do Colaborador
			</div>
		</div>
	);
}
