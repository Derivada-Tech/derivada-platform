import type { ReactNode } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Modal } from '@/app/_components/ui';
import styles from './CustomerModal.module.scss';
import type { CustomerForm, CustomerFormStep } from './types';

interface CustomerModalProps {
	isOpen: boolean;
	isEditing: boolean;
	step: CustomerFormStep;
	form: CustomerForm;
	errors: Partial<Record<keyof CustomerForm, string>>;
	cepOk: boolean;
	isSaving: boolean;
	onClose: () => void;
	onBackToCustomer: () => void;
	onContinue: () => void;
	onSave: () => void;
	onChange: (key: keyof CustomerForm, value: string) => void;
}

export function CustomerModal({
	isOpen,
	isEditing,
	step,
	form,
	errors,
	cepOk,
	isSaving,
	onClose,
	onBackToCustomer,
	onContinue,
	onSave,
	onChange,
}: CustomerModalProps) {
	const isCustomerStep = step === 'customer';

	return (
		<Modal
			isOpen={isOpen}
			onClose={onClose}
			title={
				isCustomerStep
					? isEditing
						? 'Editar cliente'
						: 'Cadastrar cliente'
					: 'Endereço do cliente'
			}
			description={
				isCustomerStep
					? 'Preencha os dados principais do cliente para continuar.'
					: 'Informe o endereço se necessário. Esta etapa é opcional.'
			}
			size="lg"
			onBack={isCustomerStep ? onClose : onBackToCustomer}
			backLabel={isCustomerStep ? 'Cancelar' : 'Voltar'}
			onContinue={isCustomerStep ? onContinue : onSave}
			continueLabel={isCustomerStep ? 'Continuar' : 'Salvar'}
			isContinueLoading={isSaving}
			closeOnBackdropClick={!isSaving}
		>
			{isCustomerStep ? (
				<CustomerDataStep form={form} errors={errors} onChange={onChange} />
			) : (
				<CustomerAddressStep form={form} cepOk={cepOk} onChange={onChange} />
			)}
		</Modal>
	);
}

function CustomerDataStep({
	form,
	errors,
	onChange,
}: {
	form: CustomerForm;
	errors: Partial<Record<keyof CustomerForm, string>>;
	onChange: (key: keyof CustomerForm, value: string) => void;
}) {
	return (
		<div className={styles.formBody}>
			<Field label="*Nome" error={errors.nome}>
				<Inp
					placeholder="Nome completo"
					value={form.nome}
					onChange={(value) => onChange('nome', value)}
					error={!!errors.nome}
				/>
			</Field>

			<Field label="E-mail" error={errors.email}>
				<Inp
					placeholder="email@empresa.com"
					value={form.email}
					onChange={(value) => onChange('email', value)}
					error={!!errors.email}
				/>
			</Field>

			<div className={styles.row2}>
				<Field label="CNPJ" error={errors.cnpj}>
					<Inp
						placeholder="00.000.000/0001-00"
						value={form.cnpj}
						onChange={(value) => onChange('cnpj', value)}
						error={!!errors.cnpj}
					/>
				</Field>
				<Field label="Telefone" error={errors.telefone}>
					<Inp
						placeholder="(00) 00000-0000"
						value={form.telefone}
						onChange={(value) => onChange('telefone', value)}
						error={!!errors.telefone}
					/>
				</Field>
			</div>
		</div>
	);
}

function CustomerAddressStep({
	form,
	cepOk,
	onChange,
}: {
	form: CustomerForm;
	cepOk: boolean;
	onChange: (key: keyof CustomerForm, value: string) => void;
}) {
	return (
		<div className={styles.formBody}>
			<div className={styles.optionalNotice}>Endereço opcional</div>

			<Field label="Logradouro">
				<Inp
					placeholder="Rua, Avenida..."
					value={form.logradouro}
					onChange={(value) => onChange('logradouro', value)}
				/>
			</Field>

			<div className={styles.row3}>
				<Field label="Número">
					<Inp
						placeholder="123"
						value={form.numero}
						onChange={(value) => onChange('numero', value)}
					/>
				</Field>
				<Field label="Complemento">
					<Inp
						placeholder="Apartamento, Sala..."
						value={form.complemento}
						onChange={(value) => onChange('complemento', value)}
					/>
				</Field>
				<Field label="Bairro">
					<Inp
						placeholder="Centro"
						value={form.bairro}
						onChange={(value) => onChange('bairro', value)}
					/>
				</Field>
			</div>

			<div className={styles.row2}>
				<Field label="CEP">
					<div className={styles.cepWrap}>
						<Inp
							placeholder="00000-000"
							value={form.cep}
							onChange={(value) => onChange('cep', value)}
							cepActive={cepOk}
						/>
						{cepOk && (
							<span className={styles.cepCheck}>
								<CheckCircle2 size={16} color="#27AE60" />
							</span>
						)}
					</div>
				</Field>
				<Field label="Cidade">
					<Inp
						placeholder="São Paulo"
						value={form.cidade}
						onChange={(value) => onChange('cidade', value)}
					/>
				</Field>
			</div>
		</div>
	);
}

function Field({
	label,
	error,
	children,
}: {
	label: string;
	error?: string;
	children: ReactNode;
}) {
	return (
		<div className={styles.field}>
			<label className={styles.fieldLabel}>{label}</label>
			{children}
			{error && <span className={styles.fieldError}>{error}</span>}
		</div>
	);
}

function Inp({
	value,
	onChange,
	placeholder,
	error,
	cepActive,
}: {
	value: string;
	onChange: (value: string) => void;
	placeholder?: string;
	error?: boolean;
	cepActive?: boolean;
}) {
	const className = [
		styles.input,
		error ? styles.inputError : '',
		cepActive ? styles.inputCepActive : '',
	]
		.filter(Boolean)
		.join(' ');

	return (
		<input
			value={value}
			onChange={(event) => onChange(event.target.value)}
			placeholder={placeholder}
			className={className}
		/>
	);
}
