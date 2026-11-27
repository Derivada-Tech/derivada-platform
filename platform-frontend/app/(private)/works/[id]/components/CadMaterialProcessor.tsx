'use client';

import { useMemo, useState } from 'react';
import {
	AlertTriangle,
	CheckCircle2,
	FileSearch,
	Sparkles,
	Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button, Table } from '@/app/_components/ui';
import type { TableColumn } from '@/app/_components/ui';
import { searchWorkMaterials } from '@/lib/fetchers/work';
import { mapCadError, useExtractCad, useExtractMaterials } from '@/lib/hooks/cad';
import type { CadDocument, CadEntity, ExtractedMaterial } from '@/lib/types/cad';
import type { MaterialSearchResult } from '@/lib/types/work';
import { FileDropzone } from './FileDropzone';
import styles from './CadMaterialProcessor.module.scss';

const PRICE_BATCH_SIZE = 5;

type ReviewRow = {
	id: string;
	originalData: ExtractedMaterial;
	category: string;
	description: string;
	quantity: number;
	unit: string;
	currentPrice: number;
	priceFound: boolean;
	isLoadingPrice: boolean;
	matchName?: string;
};

export type ApprovedCadMaterial = {
	name: string;
	description: string;
	unit: string;
	unitValue: number;
	quantity: number;
	category: string;
	originalData: ExtractedMaterial;
};

interface CadMaterialProcessorProps {
	onApprove: (materials: ApprovedCadMaterial[]) => Promise<void> | void;
	isApproving?: boolean;
	approveLabel?: string;
}

function formatCurrency(value: number) {
	return value.toLocaleString('pt-BR', {
		style: 'currency',
		currency: 'BRL',
	});
}

function toNumber(value: string) {
	const normalized = value.replace(',', '.');
	const parsed = Number(normalized);
	return Number.isFinite(parsed) ? parsed : 0;
}

function buildRows(materials: ExtractedMaterial[]): ReviewRow[] {
	return materials.map((material, index) => ({
		id: `${material.category}-${material.description}-${index}-${Date.now()}`,
		originalData: material,
		category: material.category,
		description: material.description,
		quantity: material.quantity,
		unit: material.unit,
		currentPrice: 0,
		priceFound: false,
		isLoadingPrice: Boolean(material.description.trim()),
	}));
}

function firstMatch(results: MaterialSearchResult[]) {
	return results.length > 0 ? results[0] : null;
}

export function CadMaterialProcessor({
	onApprove,
	isApproving = false,
	approveLabel = 'Adicionar à tarefa',
}: CadMaterialProcessorProps) {
	const [file, setFile] = useState<File | null>(null);
	const [rows, setRows] = useState<ReviewRow[]>([]);
	const [hasExtracted, setHasExtracted] = useState(false);
	const [errorMsg, setErrorMsg] = useState<string | null>(null);
	const [showDebug, setShowDebug] = useState(false);
	const [cadDoc, setCadDoc] = useState<CadDocument | null>(null);

	const extractMaterialsMutation = useExtractMaterials();
	const extractCadMutation = useExtractCad();

	const isProcessing = extractMaterialsMutation.isPending;

	const totals = useMemo(() => {
		const pricedRows = rows.filter((row) => row.currentPrice > 0);
		const totalValue = rows.reduce(
			(sum, row) => sum + row.quantity * row.currentPrice,
			0,
		);
		return {
			items: rows.length,
			pricedItems: pricedRows.length,
			totalValue,
		};
	}, [rows]);

	const handleSelect = (next: File | null) => {
		setFile(next);
		setRows([]);
		setHasExtracted(false);
		setErrorMsg(null);
		setCadDoc(null);
	};

	const updateRow = (id: string, patch: Partial<ReviewRow>) => {
		setRows((current) =>
			current.map((row) => (row.id === id ? { ...row, ...patch } : row)),
		);
	};

	const removeRow = (id: string) => {
		setRows((current) => current.filter((row) => row.id !== id));
	};

	const enrichRows = async (nextRows: ReviewRow[]) => {
		const chunks: ReviewRow[][] = [];
		for (let index = 0; index < nextRows.length; index += PRICE_BATCH_SIZE) {
			chunks.push(nextRows.slice(index, index + PRICE_BATCH_SIZE));
		}

		for (const chunk of chunks) {
			const settled = await Promise.allSettled(
				chunk.map(async (row) => {
					if (!row.description.trim()) return { row, match: null };
					const results = await searchWorkMaterials(row.description);
					return { row, match: firstMatch(results) };
				}),
			);

			setRows((current) =>
				current.map((row) => {
					const resultIndex = chunk.findIndex((item) => item.id === row.id);
					if (resultIndex === -1) return row;

					const result = settled[resultIndex];
					if (result.status === 'rejected') {
						return {
							...row,
							isLoadingPrice: false,
							priceFound: false,
							currentPrice: 0,
						};
					}

					const match = result.value.match;
					return {
						...row,
						isLoadingPrice: false,
						priceFound: Boolean(match),
						currentPrice: match?.unitValue ?? 0,
						unit: match?.unit || row.unit,
						matchName: match?.name,
					};
				}),
			);
		}
	};

	const runDebug = (target: File) => {
		setCadDoc(null);
		extractCadMutation.mutate(target, {
			onSuccess: (data) => setCadDoc(data),
			onError: () => {
				// Toast handled by the hook; debug panel just stays empty.
			},
		});
	};

	const handleExtract = () => {
		if (!file) {
			toast.error('Selecione um arquivo .dwg ou .dxf.');
			return;
		}
		setErrorMsg(null);
		setRows([]);
		setHasExtracted(false);
		extractMaterialsMutation.mutate(file, {
			onSuccess: (data) => {
				const nextRows = buildRows(data);
				setRows(nextRows);
				setHasExtracted(true);
				void enrichRows(nextRows);
			},
			onError: (error) => setErrorMsg(mapCadError(error)),
		});
		if (showDebug) runDebug(file);
	};

	const handleToggleDebug = () => {
		const next = !showDebug;
		setShowDebug(next);
		if (next && file && !cadDoc && !extractCadMutation.isPending) {
			runDebug(file);
		}
	};

	const handleApprove = async () => {
		const validatedRows = rows
			.filter((row) => row.currentPrice > 0)
			.map((row) => ({
				name: row.matchName ?? row.description,
				description: row.description,
				unit: row.unit,
				unitValue: row.currentPrice,
				quantity: row.quantity,
				category: row.category,
				originalData: row.originalData,
			}));

		await onApprove(validatedRows);
	};

	const entityColumns: TableColumn<CadEntity>[] = [
		{ key: 'type', header: 'Tipo', sortable: true, filterable: true },
		{ key: 'layerName', header: 'Camada', sortable: true, filterable: true },
		{
			key: 'textValue',
			header: 'Texto',
			accessor: (entity) => entity.textValue || '—',
			searchValue: (entity) => entity.textValue ?? '',
		},
	];

	return (
		<section className={styles.processor}>
			<header className={styles.header}>
				<div>
					<h3 className={styles.title}>Importar materiais do CAD</h3>
					<p className={styles.subtitle}>
						Envie o desenho, revise as linhas extraídas e adicione os itens válidos à tarefa.
					</p>
				</div>
			</header>

			<div className={styles.uploadCard}>
				<FileDropzone file={file} onSelect={handleSelect} disabled={isProcessing} />

				<div className={styles.uploadActions}>
					<label className={styles.debugToggle}>
						<input
							type="checkbox"
							checked={showDebug}
							onChange={handleToggleDebug}
							disabled={isProcessing}
						/>
						Mostrar dados brutos (debug)
					</label>

					<Button
						text={isProcessing ? 'Processando...' : 'Extrair materiais'}
						icon={Sparkles}
						onClick={handleExtract}
						isLoading={isProcessing}
						disabled={!file || isProcessing}
					/>
				</div>

				{isProcessing && (
					<p className={styles.processingHint}>
						Processando arquivo CAD... isso pode levar alguns segundos.
					</p>
				)}
			</div>

			{errorMsg && (
				<div className={styles.errorPanel} role="alert">
					<AlertTriangle size={18} />
					<span>{errorMsg}</span>
				</div>
			)}

			{hasExtracted && !errorMsg && (
				<div className={styles.resultsCard}>
					<header className={styles.resultsHeader}>
						<div>
							<h3 className={styles.resultsTitle}>Revisão dos materiais</h3>
							<p className={styles.resultsSubtitle}>
								Ajuste quantidades, unidades e preços antes de gravar na tarefa.
							</p>
						</div>
						<span className={styles.resultsCount}>
							{totals.items === 0
								? 'Nenhum item'
								: `${totals.items} ${totals.items === 1 ? 'item' : 'itens'}`}
						</span>
					</header>

					{rows.length === 0 ? (
						<p className={styles.emptyState}>
							Nenhum material encontrado neste arquivo.
						</p>
					) : (
						<div className={styles.reviewTableWrap}>
							<table className={styles.reviewTable}>
								<thead>
									<tr>
										<th>Categoria</th>
										<th>Descrição</th>
										<th>Quantidade</th>
										<th>Unidade</th>
										<th>Preço unitário</th>
										<th>Total</th>
										<th>Ações</th>
									</tr>
								</thead>
								<tbody>
									{rows.map((row) => {
										const total = row.quantity * row.currentPrice;
										const needsReview = !row.isLoadingPrice && row.currentPrice <= 0;
										return (
											<tr
												key={row.id}
												className={needsReview ? styles.needsReviewRow : undefined}
											>
												<td data-label="Categoria">{row.category || 'Geral'}</td>
												<td data-label="Descrição">
													<div className={styles.descriptionCell}>
														<span>{row.description || 'Sem descrição'}</span>
														{row.priceFound && (
															<span
																className={styles.foundBadge}
																title={row.matchName}
															>
																<CheckCircle2 size={14} />
																Encontrado no histórico
															</span>
														)}
														{needsReview && (
															<span className={styles.reviewBadge}>
																<AlertTriangle size={14} />
																Revisar manualmente
															</span>
														)}
													</div>
												</td>
												<td data-label="Quantidade">
													<input
														className={styles.numberInput}
														type="number"
														min="0"
														step="0.01"
														value={row.quantity}
														onChange={(event) =>
															updateRow(row.id, {
																quantity: toNumber(event.target.value),
															})
														}
														aria-label={`Quantidade de ${row.description}`}
													/>
												</td>
												<td data-label="Unidade">
													<input
														className={styles.unitInput}
														value={row.unit}
														onChange={(event) =>
															updateRow(row.id, { unit: event.target.value })
														}
														aria-label={`Unidade de ${row.description}`}
													/>
												</td>
												<td data-label="Preço unitário">
													{row.isLoadingPrice ? (
														<span className={styles.priceSkeleton} />
													) : (
														<input
															className={styles.moneyInput}
															type="number"
															min="0"
															step="0.01"
															value={row.currentPrice}
															onChange={(event) =>
																updateRow(row.id, {
																	currentPrice: toNumber(event.target.value),
																	priceFound:
																		toNumber(event.target.value) > 0
																			? row.priceFound
																			: false,
																})
															}
															aria-label={`Preço unitário de ${row.description}`}
														/>
													)}
												</td>
												<td data-label="Total" className={styles.totalCell}>
													{formatCurrency(total)}
												</td>
												<td data-label="Ações">
													<button
														type="button"
														className={styles.deleteRowButton}
														onClick={() => removeRow(row.id)}
														aria-label={`Remover ${row.description}`}
													>
														<Trash2 size={16} />
													</button>
												</td>
											</tr>
										);
									})}
								</tbody>
							</table>
						</div>
					)}

					<footer className={styles.reviewFooter}>
						<div className={styles.footerMetric}>
							<span>Itens</span>
							<strong>{totals.items}</strong>
						</div>
						<div className={styles.footerMetric}>
							<span>Com preço</span>
							<strong>
								{totals.pricedItems}/{totals.items}
							</strong>
						</div>
						<div className={styles.footerMetric}>
							<span>Valor total</span>
							<strong>{formatCurrency(totals.totalValue)}</strong>
						</div>
						<Button
							text={approveLabel}
							backgroundColor="success"
							onClick={handleApprove}
							isLoading={isApproving}
							disabled={rows.length === 0 || totals.pricedItems === 0 || isApproving}
						/>
					</footer>
				</div>
			)}

			{showDebug && (
				<div className={styles.debugCard}>
					<header className={styles.resultsHeader}>
						<h3 className={styles.resultsTitle}>
							<FileSearch size={16} />
							Dados brutos do desenho
						</h3>
						{extractCadMutation.isPending && (
							<span className={styles.resultsCount}>Carregando...</span>
						)}
					</header>

					{!cadDoc && !extractCadMutation.isPending ? (
						<p className={styles.debugEmpty}>
							Extraia um arquivo para ver camadas e entidades.
						</p>
					) : cadDoc ? (
						<>
							<div className={styles.layersBlock}>
								<span className={styles.blockLabel}>
									Camadas ({cadDoc.layers.length})
								</span>
								<div className={styles.chips}>
									{cadDoc.layers.length === 0 ? (
										<span className={styles.debugEmpty}>Nenhuma camada.</span>
									) : (
										cadDoc.layers.map((layer, index) => (
											<span key={`${layer.name}-${index}`} className={styles.chip}>
												{layer.name || '—'}
											</span>
										))
									)}
								</div>
							</div>

							<div className={styles.tableArea}>
								<span className={styles.blockLabel}>
									Entidades ({cadDoc.entities.length})
								</span>
								<Table<CadEntity>
									data={cadDoc.entities}
									columns={entityColumns}
									rowKey={(entity, index) =>
										`${entity.type}-${entity.layerName}-${index}`
									}
									searchPlaceholder="Buscar entidade..."
									emptyText="Nenhuma entidade encontrada."
								/>
							</div>
						</>
					) : null}
				</div>
			)}
		</section>
	);
}
