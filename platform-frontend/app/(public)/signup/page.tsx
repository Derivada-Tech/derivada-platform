'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import {
	ArrowRight,
	Building,
	Lock,
	Phone,
	Shield,
	ShieldCheck,
	User,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button, TextField } from '@/app/_components/ui';
import { useLogin, useSignup } from '@/lib/hooks/user';
import styles from '../auth.module.scss';

const normalizePhone = (value: string) => value.replace(/\D/g, '');

export default function SignupPage() {
	const router = useRouter();
	const signupMutation = useSignup();
	const loginMutation = useLogin();
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [phone, setPhone] = useState('');
	const [password, setPassword] = useState('');
	const [confirm, setConfirm] = useState('');
	const [error, setError] = useState<string | null>(null);

	const isPending = signupMutation.isPending || loginMutation.isPending;

	const onSubmit = async (e: FormEvent) => {
		e.preventDefault();
		setError(null);

		if (password.length < 6) {
			setError('A senha deve ter pelo menos 6 caracteres.');
			return;
		}

		if (password !== confirm) {
			setError('As senhas não coincidem.');
			return;
		}

		try {
			await signupMutation.mutateAsync({
				name,
				phone: normalizePhone(phone),
				email,
				password,
			});
			await loginMutation.mutateAsync({ email, password });
			toast.success('Conta criada com sucesso!');
			router.replace('/dashboard');
		} catch (err) {
			const message =
				(err as { data?: { error?: string } })?.data?.error ??
				'Não foi possível concluir o cadastro.';
			setError(message);
		}
	};

	return (
		<div className={styles.card}>
			<div className={styles.heading}>
				<h1 className={styles.title}>Criar Conta</h1>
				<p className={styles.subtitle}>
					Junte-se à excelência em serviços elétricos da Derivada.
				</p>
			</div>

			{error && <div className={styles.alert}>{error}</div>}

			<form className={styles.form} onSubmit={onSubmit}>
				<TextField
					id="name"
					type="text"
					label="Nome Completo"
					icon={User}
					placeholder="Digite seu nome completo"
					value={name}
					onChange={(e) => setName(e.target.value)}
					disabled={isPending}
					required
					autoComplete="name"
				/>

				<TextField
					id="email"
					type="email"
					label="E-mail Corporativo"
					icon={Building}
					placeholder="nome@empresa.com.br"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					disabled={isPending}
					required
					autoComplete="email"
				/>

				<TextField
					id="phone"
					type="tel"
					label="Telefone"
					icon={Phone}
					placeholder="(00) 00000-0000"
					value={phone}
					onChange={(e) => setPhone(e.target.value)}
					disabled={isPending}
					autoComplete="tel"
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
					text={isPending ? 'Cadastrando...' : 'Cadastrar-se'}
					icon={ArrowRight}
					iconPosition="right"
					isLoading={isPending}
					fullWidth
					size="lg"
					className={styles.submitAction}
				/>
			</form>

			<p className={styles.switchLine}>
				Já tenho uma conta,{' '}
				<Link href="/login" className={styles.switchLink}>
					entrar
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
