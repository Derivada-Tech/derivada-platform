export interface ExtractedMaterial {
	category: string;
	quantity: number;
	unit: string;
	description: string;
}

export interface CadLayer {
	name: string;
}

export interface CadEntity {
	type: string;
	layerName: string;
	textValue?: string | null;
}

export interface CadDocument {
	layers: CadLayer[];
	entities: CadEntity[];
}
