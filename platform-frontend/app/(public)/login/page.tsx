'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button, TextField } from '@/app/_components/ui';
import { useLogin } from '@/lib/hooks/user';
import styles from '../auth.module.scss';

export default function LoginPage() {
	const router = useRouter();
	const { mutateAsync, isPending } = useLogin();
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
			const message =
				(err as { data?: { error?: string } })?.data?.error ??
				'E-mail ou senha incorretos.';
			setError(message);
		}
	};

	return (
		<div className={styles.card}>
			<div className={styles.heading}>
				<h1 className={styles.title}>Acessar Conta</h1>
				<p className={styles.subtitle}>
					Entre com suas credenciais para acessar o painel da Derivada.
				</p>
			</div>

			{error && <div className={styles.alert}>{error}</div>}

			<form className={styles.form} onSubmit={onSubmit}>
				<TextField
					id="email"
					type="email"
					label="E-mail Corporativo"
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
				Não tenho uma conta,{' '}
				<Link href="/signup" className={styles.switchLink}>
					cadastrar-se
				</Link>
				.
			</p>

			<p className={styles.switchLine}>
				Sou colaborador,{' '}
				<Link href="/employee/login" className={styles.switchLink}>
					acessar área do empregado
				</Link>
				.
			</p>

			<hr className={styles.divider} />

			<div className={styles.trust}>
				<ShieldCheck /> Ambiente 100% Seguro
			</div>
		</div>
	);
}
