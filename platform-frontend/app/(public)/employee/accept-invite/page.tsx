'use client';

import { FormEvent, Suspense, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, KeyRound, Lock, Shield, ShieldCheck } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Button, TextField } from '@/app/_components/ui';
import { useAcceptInvite } from '@/lib/hooks/auth';
import { getApiErrorMessage } from '@/lib/utils/api-error';
import styles from '../../auth.module.scss';

function AcceptInviteForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const token = searchParams.get('token') ?? '';

	const { mutateAsync, isPending } = useAcceptInvite();
	const [password, setPassword] = useState('');
	const [confirm, setConfirm] = useState('');
	const [error, setError] = useState<string | null>(null);

	const onSubmit = async (e: FormEvent) => {
		e.preventDefault();
		setError(null);

		if (!token) {
			setError('Link de ativação inválido. Solicite um novo ao seu empregador.');
			return;
		}

		if (password.length < 6) {
			setError('A senha deve ter pelo menos 6 caracteres.');
			return;
		}

		if (password !== confirm) {
			setError('As senhas não coincidem.');
			return;
		}

		try {
			await mutateAsync({ token, password });
			toast.success('Conta ativada! Agora é só entrar.');
			router.replace('/employee/login');
		} catch (err) {
			setError(
				getApiErrorMessage(
					err,
					'Não foi possível ativar a conta. O convite pode ser inválido ou ter expirado.',
				),
			);
		}
	};

	if (!token) {
		return (
			<div className={styles.card}>
				<div className={styles.heading}>
					<h1 className={styles.title}>Convite inválido</h1>
					<p className={styles.subtitle}>
						Este link de ativação não contém um convite válido. Solicite um novo
						link ao seu empregador.
					</p>
				</div>

				<p className={styles.switchLine}>
					Já ativou sua conta?{' '}
					<Link href="/employee/login" className={styles.switchLink}>
						entrar
					</Link>
					.
				</p>
			</div>
		);
	}

	return (
		<div className={styles.card}>
			<div className={styles.heading}>
				<h1 className={styles.title}>Ativar Conta</h1>
				<p className={styles.subtitle}>
					Defina sua senha para concluir a ativação do seu acesso.
				</p>
			</div>

			{error && <div className={styles.alert}>{error}</div>}

			<form className={styles.form} onSubmit={onSubmit}>
				<TextField
					id="password"
					type="password"
					label="Nova Senha"
					icon={Lock}
					placeholder="••••••••"
					value={password}
					onChange={(e) => setPassword(e.target.value)}
					disabled={isPending}
					required
					minLength={6}
					autoComplete="new-password"
				/>

				<TextField
					id="confirm"
					type="password"
					label="Confirmar Senha"
					icon={Shield}
					placeholder="••••••••"
					value={confirm}
					onChange={(e) => setConfirm(e.target.value)}
					disabled={isPending}
					required
					minLength={6}
					autoComplete="new-password"
				/>

				<Button
					type="submit"
					text={isPending ? 'Ativando...' : 'Ativar e continuar'}
					icon={ArrowRight}
					iconPosition="right"
					isLoading={isPending}
					fullWidth
					size="lg"
					className={styles.submitAction}
				/>
			</form>

			<p className={styles.switchLine}>
				Já ativou sua conta?{' '}
				<Link href="/employee/login" className={styles.switchLink}>
					entrar
				</Link>
				.
			</p>

			<hr className={styles.divider} />

			<div className={styles.trust}>
				<ShieldCheck /> Ativação Segura
			</div>
		</div>
	);
}

export default function AcceptInvitePage() {
	return (
		<Suspense
			fallback={
				<div className={styles.card}>
					<div className={styles.heading}>
						<KeyRound />
						<p className={styles.subtitle}>Carregando convite...</p>
					</div>
				</div>
			}
		>
			<AcceptInviteForm />
		</Suspense>
	);
}
