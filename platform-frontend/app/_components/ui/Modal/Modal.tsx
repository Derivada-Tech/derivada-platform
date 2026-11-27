'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from '../Button';
import styles from './Modal.module.scss';

interface ModalProps {
	isOpen: boolean;
	onClose: () => void;
	title?: string;
	description?: string;
	children?: ReactNode;
	onBack?: () => void;
	onContinue?: () => void;
	backLabel?: string;
	continueLabel?: string;
	isContinueDisabled?: boolean;
	isContinueLoading?: boolean;
	hideFooter?: boolean;
	size?: 'sm' | 'md' | 'lg' | 'xl';
	closeOnBackdropClick?: boolean;
	keepMounted?: boolean;
}

const cx = (...classes: Array<string | false | null | undefined>) =>
	classes.filter(Boolean).join(' ');

export function Modal({
	isOpen,
	onClose,
	title,
	description,
	children,
	onBack,
	onContinue,
	backLabel = 'Voltar',
	continueLabel = 'Continuar',
	isContinueDisabled = false,
	isContinueLoading = false,
	hideFooter = false,
	size = 'md',
	closeOnBackdropClick = true,
	keepMounted = false,
}: ModalProps) {
	const dialogRef = useRef<HTMLDivElement>(null);
	const onCloseRef = useRef(onClose);

	useEffect(() => {
		onCloseRef.current = onClose;
	}, [onClose]);

	useEffect(() => {
		if (!isOpen) return;

		const handleKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') onCloseRef.current();
		};

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		document.addEventListener('keydown', handleKey);
		dialogRef.current?.focus();

		return () => {
			document.body.style.overflow = previousOverflow;
			document.removeEventListener('keydown', handleKey);
		};
	}, [isOpen]);

	if ((!isOpen && !keepMounted) || typeof document === 'undefined') return null;

	const showFooter = !hideFooter && (onBack || onContinue);

	return createPortal(
		<div
			className={cx(styles.backdrop, !isOpen && styles.hidden)}
			onClick={closeOnBackdropClick ? onClose : undefined}
			role="presentation"
			aria-hidden={!isOpen || undefined}
		>
			<div
				ref={dialogRef}
				className={cx(styles.dialog, styles[size])}
				role="dialog"
				aria-modal="true"
				aria-labelledby={title ? 'modal-title' : undefined}
				aria-describedby={description ? 'modal-description' : undefined}
				tabIndex={-1}
				onClick={(event) => event.stopPropagation()}
			>
				<button
					type="button"
					className={styles.closeButton}
					onClick={onClose}
					aria-label="Fechar"
				>
					<X size={18} aria-hidden="true" />
				</button>

				{(title || description) && (
					<header className={styles.header}>
						{title && (
							<h2 id="modal-title" className={styles.title}>
								{title}
							</h2>
						)}
						{description && (
							<p id="modal-description" className={styles.description}>
								{description}
							</p>
						)}
					</header>
				)}

				<div className={styles.body}>{children}</div>

				{showFooter && (
					<footer className={styles.footer}>
						<Button
							text={backLabel}
							backgroundColor="ghost"
							onClick={onBack}
							isHidden={!onBack}
						/>
						<Button
							text={continueLabel}
							backgroundColor="primary"
							onClick={onContinue}
							disabled={isContinueDisabled}
							isLoading={isContinueLoading}
							isHidden={!onContinue}
						/>
					</footer>
				)}
			</div>
		</div>,
		document.body,
	);
}
