import type { HTMLAttributes } from 'react';
import styles from './StatusBadge.module.scss';

type StatusTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
	text: string;
	tone?: StatusTone;
	showDot?: boolean;
}

const cx = (...classes: Array<string | false | null | undefined>) =>
	classes.filter(Boolean).join(' ');

export function StatusBadge({
	text,
	tone = 'neutral',
	showDot = true,
	className,
	...props
}: StatusBadgeProps) {
	return (
		<span className={cx(styles.badge, styles[tone], className)} {...props}>
			{showDot && <span className={styles.dot} aria-hidden="true" />}
			{text}
		</span>
	);
}
