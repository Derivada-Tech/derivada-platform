export interface CustomerAddress {
	street?: string | null;
	number?: string | null;
	complement?: string | null;
	neighborhood?: string | null;
	postalCode?: string | null;
	city?: string | null;
}

export interface Customer {
	id: string;
	name: string;
	cnpj?: string | null;
	email?: string | null;
	phone?: string | null;
	address?: CustomerAddress | null;
	deletedAtUtc?: string | null;
	createdAtUtc: string;
	updatedAtUtc: string;
}

export interface CustomerPayload {
	name: string;
	cnpj?: string | null;
	email?: string | null;
	phone?: string | null;
	address?: CustomerAddress | null;
}
