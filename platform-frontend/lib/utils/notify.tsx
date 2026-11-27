import { toast } from 'sonner';
import { ShieldAlert, X } from 'lucide-react';
import { getApiErrorMessage, isForbidden } from './api-error';
import styles from './notify.module.scss';

export const FORBIDDEN_TOAST_ID = 'forbidden';

const DEFAULT_FORBIDDEN_MESSAGE =
	'Seu nível de acesso não permite esta ação. Fale com o administrador da conta.';

/**
 * Custom sonner alert shown when an employee without the required permission
 * attempts a mutating action (HTTP 403). Uses a fixed id so concurrent denials
 * collapse into a single alert.
 */
export const toastForbidden = (message: string = DEFAULT_FORBIDDEN_MESSAGE) => {
	toast.custom(
		(id) => (
			<div className={styles.toast} role="alert" aria-live="assertive">
				<span className={styles.icon}>
					<ShieldAlert size={20} aria-hidden />
				</span>
				<div className={styles.content}>
					<p className={styles.title}>Permissão insuficiente</p>
					<p className={styles.message}>{message}</p>
				</div>
				<button
					type="button"
					className={styles.close}
					onClick={() => toast.dismiss(id)}
					aria-label="Fechar"
				>
					<X size={16} aria-hidden />
				</button>
			</div>
		),
		{ id: FORBIDDEN_TOAST_ID, duration: 6000 },
	);
};

/**
 * Standard error toast for a failed mutation. Skips 403 — those are surfaced
 * globally by the permission alert (see the MutationCache in providers).
 */
export const notifyMutationError = (error: unknown, fallback: string) => {
	if (isForbidden(error)) return;
	toast.error(getApiErrorMessage(error, fallback));
};
