import { createElement, isValidElement } from 'react';
import type { ElementType, InputHTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import styles from './TextField.module.scss';

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
	label?: string;
	icon?: LucideIcon | ElementType | ReactNode;
	helpText?: string;
	errorText?: string;
	isHidden?: boolean;
}

const cx = (...classes: Array<string | false | null | undefined>) =>
	classes.filter(Boolean).join(' ');

export function TextField({
	label,
	icon,
	helpText,
	errorText,
	isHidden = false,
	className,
	id,
	'aria-invalid': ariaInvalid,
	...props
}: TextFieldProps) {
	const inputId = id ?? props.name;
	const describedBy =
		errorText && inputId
			? `${inputId}-error`
			: helpText && inputId
				? `${inputId}-help`
				: undefined;
	const invalid = ariaInvalid ?? (Boolean(errorText) || undefined);
	const iconNode = icon ? (
		<span className={styles.icon}>
			{isValidElement(icon)
				? icon
				: createElement(icon as ElementType, {
						size: 18,
						'aria-hidden': true,
					})}
		</span>
	) : null;

	return (
		<div className={cx(styles.field, isHidden && styles.hidden)}>
			{label && (
				<label className={styles.label} htmlFor={inputId}>
					{label}
				</label>
			)}
			<div className={styles.inputWrap}>
				{iconNode}
				<input
					id={inputId}
					className={cx(styles.input, iconNode && styles.withIcon, className)}
					aria-describedby={describedBy}
					aria-invalid={invalid}
					{...props}
				/>
			</div>
			{errorText && inputId && (
				<span id={`${inputId}-error`} className={styles.errorText}>
					{errorText}
				</span>
			)}
			{!errorText && helpText && inputId && (
				<span id={`${inputId}-help`} className={styles.helpText}>
					{helpText}
				</span>
			)}
		</div>
	);
}
