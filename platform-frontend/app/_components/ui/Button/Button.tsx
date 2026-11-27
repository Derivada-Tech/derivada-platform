import { createElement, isValidElement } from 'react';
import type { ButtonHTMLAttributes, ElementType, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import styles from './Button.module.scss';

type ButtonColor =
	| 'primary'
	| 'secondary'
	| 'tertiary'
	| 'success'
	| 'warning'
	| 'danger'
	| 'ghost';

type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	text?: string;
	backgroundColor?: ButtonColor;
	icon?: LucideIcon | ElementType | ReactNode;
	iconPosition?: 'left' | 'right';
	isLoading?: boolean;
	isHidden?: boolean;
	fullWidth?: boolean;
	size?: ButtonSize;
}

const cx = (...classes: Array<string | false | null | undefined>) =>
	classes.filter(Boolean).join(' ');

export function Button({
	text,
	backgroundColor = 'primary',
	icon,
	iconPosition = 'left',
	isLoading = false,
	isHidden = false,
	fullWidth = false,
	size = 'md',
	children,
	className,
	disabled,
	type = 'button',
	...props
}: ButtonProps) {
	const content = children ?? text;
	const iconNode = icon ? (
		<span className={styles.icon}>
			{isValidElement(icon)
				? icon
				: createElement(icon as ElementType, {
						size: 16,
						'aria-hidden': true,
					})}
		</span>
	) : null;

	return (
		<button
			type={type}
			className={cx(
				styles.button,
				styles[backgroundColor],
				styles[size],
				fullWidth && styles.fullWidth,
				isHidden && styles.hidden,
				!content && styles.iconOnly,
				className,
			)}
			disabled={disabled || isLoading}
			aria-busy={isLoading || undefined}
			{...props}
		>
			{isLoading && <span className={styles.spinner} aria-hidden="true" />}
			{!isLoading && iconPosition === 'left' && iconNode}
			{content && <span>{content}</span>}
			{!isLoading && iconPosition === 'right' && iconNode}
		</button>
	);
}
