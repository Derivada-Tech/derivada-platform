export interface CustomerForm {
	nome: string;
	cnpj: string;
	email: string;
	telefone: string;
	logradouro: string;
	numero: string;
	complemento: string;
	bairro: string;
	cep: string;
	cidade: string;
}

export type CustomerFormStep = 'customer' | 'address';

