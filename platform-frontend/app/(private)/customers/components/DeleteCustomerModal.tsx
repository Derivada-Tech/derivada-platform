import { Trash2 } from 'lucide-react';
import { Button, Modal } from '@/app/_components/ui';
import type { Customer } from '@/lib/types/customer';
import styles from './DeleteCustomerModal.module.scss';

interface DeleteCustomerModalProps {
	customer: Customer | null;
	isDeleting: boolean;
	onClose: () => void;
	onConfirm: () => void;
}

export function DeleteCustomerModal({
	customer,
	isDeleting,
	onClose,
	onConfirm,
}: DeleteCustomerModalProps) {
	return (
		<Modal
			isOpen={customer !== null}
			onClose={onClose}
			title="Remover cliente"
			description={
				customer
					? `Tem certeza que deseja remover "${customer.name}"? Esta ação não pode ser desfeita.`
					: undefined
			}
			size="md"
			hideFooter
			closeOnBackdropClick={!isDeleting}
		>
			<div className={styles.deleteWarning}>
				<Trash2 size={20} aria-hidden="true" />
				<span>O cliente será removido da lista de clientes cadastrados.</span>
			</div>
			<div className={styles.deleteActions}>
				<Button
					text="Cancelar"
					backgroundColor="ghost"
					onClick={onClose}
					disabled={isDeleting}
				/>
				<Button
					text="Remover"
					backgroundColor="danger"
					onClick={onConfirm}
					isLoading={isDeleting}
				/>
			</div>
		</Modal>
	);
}
