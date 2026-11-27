import api from '../api';
import { API_ROUTES } from '../api/routes';
import type {
	CadDocument,
	CadEntity,
	CadLayer,
	ExtractedMaterial,
} from '../types/cad';

const buildForm = (file: File) => {
	const formData = new FormData();
	formData.append('file', file);
	return formData;
};

// The .NET serializer may emit PascalCase keys (Category, Quantity, ...).
// Read both casings so the UI is resilient regardless of the backend config.
type Loose = Record<string, unknown>;

const str = (...values: unknown[]) => {
	for (const value of values) {
		if (value != null) return String(value);
	}
	return '';
};

const num = (...values: unknown[]) => {
	for (const value of values) {
		if (value == null) continue;
		const parsed = Number(value);
		if (!Number.isNaN(parsed)) return parsed;
	}
	return 0;
};

const normalizeMaterial = (raw: Loose): ExtractedMaterial => ({
	category: str(raw.category, raw.Category),
	quantity: num(raw.quantity, raw.Quantity),
	unit: str(raw.unit, raw.Unit),
	description: str(raw.description, raw.Description),
});

const normalizeMaterials = (data: unknown): ExtractedMaterial[] =>
	Array.isArray(data) ? data.map((item) => normalizeMaterial(item as Loose)) : [];

const normalizeLayer = (raw: Loose): CadLayer => ({
	name: str(raw.name, raw.Name),
});

const normalizeEntity = (raw: Loose): CadEntity => ({
	type: str(raw.type, raw.Type),
	layerName: str(raw.layerName, raw.LayerName),
	textValue: (raw.textValue ?? raw.TextValue ?? null) as string | null,
});

const normalizeDocument = (data: unknown): CadDocument => {
	const doc = (data ?? {}) as Loose;
	const layers = (doc.layers ?? doc.Layers ?? []) as Loose[];
	const entities = (doc.entities ?? doc.Entities ?? []) as Loose[];
	return {
		layers: Array.isArray(layers) ? layers.map(normalizeLayer) : [],
		entities: Array.isArray(entities) ? entities.map(normalizeEntity) : [],
	};
};

export const extractMaterials = (file: File) =>
	api
		.post(API_ROUTES.CAD_EXTRACT_MATERIALS, buildForm(file))
		.then((res) => normalizeMaterials(res.data));

export const extractCad = (file: File) =>
	api
		.post(API_ROUTES.CAD_EXTRACT, buildForm(file))
		.then((res) => normalizeDocument(res.data));
