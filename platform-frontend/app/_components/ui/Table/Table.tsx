'use client';

import {
	createElement,
	isValidElement,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import type {
	ElementType,
	ReactNode,
	HTMLAttributes,
	MouseEvent,
} from 'react';
import {
	ChevronLeft,
	ChevronRight,
	ChevronsUpDown,
	ChevronUp,
	ChevronDown,
	Search,
	SlidersHorizontal,
	X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { TextField } from '../TextField';
import { Button } from '../Button';
import styles from './Table.module.scss';

type SortDirection = 'asc' | 'desc';

export type TableColumn<T> = {
	key: string;
	header: ReactNode;
	accessor?: (row: T) => ReactNode;
	sortable?: boolean;
	filterable?: boolean;
	sortValue?: (row: T) => string | number | Date | null | undefined;
	filterValue?: (row: T) => string | number | null | undefined;
	searchValue?: (row: T) => string | number | null | undefined;
	align?: 'left' | 'center' | 'right';
	width?: string;
	className?: string;
};

export type TableAction<T> = {
	icon: LucideIcon | ElementType | ReactNode;
	label: string;
	onClick: (row: T, event: MouseEvent<HTMLButtonElement>) => void;
	tone?: 'default' | 'danger';
	isHidden?: (row: T) => boolean;
	isDisabled?: (row: T) => boolean;
};

interface TableProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
	data: T[];
	columns: TableColumn<T>[];
	actions?: TableAction<T>[];
	isLoading?: boolean;
	pageSize?: number;
	searchable?: boolean;
	searchPlaceholder?: string;
	rowKey?: (row: T, index: number) => string | number;
	emptyText?: string;
	skeletonRows?: number;
	headerExtra?: ReactNode;
	onRowClick?: (row: T) => void;
}

const cx = (...classes: Array<string | false | null | undefined>) =>
	classes.filter(Boolean).join(' ');

function renderIcon(
	icon: LucideIcon | ElementType | ReactNode,
	size = 16,
): ReactNode {
	if (!icon) return null;
	if (isValidElement(icon)) return icon;
	return createElement(icon as ElementType, { size, 'aria-hidden': true });
}

function defaultSearchValue(row: unknown): string {
	if (row == null) return '';
	if (typeof row === 'object') {
		return Object.values(row as Record<string, unknown>)
			.map((v) => (v == null ? '' : String(v)))
			.join(' ')
			.toLowerCase();
	}
	return String(row).toLowerCase();
}

function compare(a: unknown, b: unknown): number {
	if (a == null && b == null) return 0;
	if (a == null) return -1;
	if (b == null) return 1;
	if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
	if (typeof a === 'number' && typeof b === 'number') return a - b;
	return String(a).localeCompare(String(b), undefined, { numeric: true });
}

export function Table<T>({
	data,
	columns,
	actions,
	isLoading = false,
	pageSize = 10,
	searchable = true,
	searchPlaceholder = 'Pesquisar...',
	rowKey,
	emptyText = 'Nenhum registro encontrado.',
	skeletonRows,
	headerExtra,
	onRowClick,
	className,
	...rest
}: TableProps<T>) {
	const [search, setSearch] = useState('');
	const [sort, setSort] = useState<{ key: string; direction: SortDirection } | null>(null);
	const [filters, setFilters] = useState<Record<string, string>>({});
	const [openFilter, setOpenFilter] = useState<string | null>(null);
	const [page, setPage] = useState(1);
	const filterPopoverRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (!openFilter) return;
		const handler = (event: Event) => {
			if (!filterPopoverRef.current) return;
			if (!filterPopoverRef.current.contains(event.target as Node)) {
				setOpenFilter(null);
			}
		};
		document.addEventListener('mousedown', handler);
		return () => document.removeEventListener('mousedown', handler);
	}, [openFilter]);

	const resetKey = `${data.length}|${pageSize}`;
	const [lastResetKey, setLastResetKey] = useState(resetKey);
	if (lastResetKey !== resetKey) {
		setLastResetKey(resetKey);
		setPage(1);
	}

	const filtered = useMemo(() => {
		let rows = data;

		if (search.trim()) {
			const needle = search.trim().toLowerCase();
			rows = rows.filter((row) => {
				const customValues = columns
					.map((col) => col.searchValue?.(row))
					.filter((v) => v != null)
					.map((v) => String(v).toLowerCase());
				if (customValues.length > 0) {
					return customValues.some((v) => v.includes(needle));
				}
				return defaultSearchValue(row).includes(needle);
			});
		}

		const activeFilters = Object.entries(filters).filter(([, v]) => v.trim() !== '');
		if (activeFilters.length > 0) {
			rows = rows.filter((row) =>
				activeFilters.every(([key, value]) => {
					const col = columns.find((c) => c.key === key);
					if (!col) return true;
					const raw =
						col.filterValue?.(row) ??
						(col.accessor ? null : (row as Record<string, unknown>)[key]);
					const haystack =
						raw == null ? defaultSearchValue(row) : String(raw).toLowerCase();
					return haystack.includes(value.trim().toLowerCase());
				}),
			);
		}

		if (sort) {
			const col = columns.find((c) => c.key === sort.key);
			if (col) {
				const dir = sort.direction === 'asc' ? 1 : -1;
				rows = [...rows].sort((a, b) => {
					const av =
						col.sortValue?.(a) ?? (a as Record<string, unknown>)[col.key];
					const bv =
						col.sortValue?.(b) ?? (b as Record<string, unknown>)[col.key];
					return compare(av, bv) * dir;
				});
			}
		}

		return rows;
	}, [data, search, filters, sort, columns]);

	const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
	const currentPage = Math.min(page, totalPages);
	const start = (currentPage - 1) * pageSize;
	const visible = filtered.slice(start, start + pageSize);

	const toggleSort = (key: string) => {
		setSort((prev) => {
			if (!prev || prev.key !== key) return { key, direction: 'asc' };
			if (prev.direction === 'asc') return { key, direction: 'desc' };
			return null;
		});
		setPage(1);
	};

	const setFilterValue = (key: string, value: string) => {
		setFilters((prev) => ({ ...prev, [key]: value }));
		setPage(1);
	};

	const clearFilter = (key: string) => {
		setFilters((prev) => {
			const next = { ...prev };
			delete next[key];
			return next;
		});
		setPage(1);
	};

	const handleSearch = (value: string) => {
		setSearch(value);
		setPage(1);
	};

	const skeletonCount = skeletonRows ?? pageSize;
	const colSpan = columns.length + (actions && actions.length > 0 ? 1 : 0);

	return (
		<div className={cx(styles.wrapper, className)} {...rest}>
			{(searchable || headerExtra) && (
				<div className={styles.toolbar}>
					{searchable && (
						<div className={styles.searchWrap}>
							<TextField
								name="table-search"
								icon={Search}
								placeholder={searchPlaceholder}
								value={search}
								onChange={(e) => handleSearch(e.target.value)}
								aria-label="Pesquisar"
							/>
						</div>
					)}
					{headerExtra && <div className={styles.headerExtra}>{headerExtra}</div>}
				</div>
			)}

			<div className={styles.tableScroll}>
				<table className={styles.table}>
					<thead>
						<tr>
							{columns.map((col) => {
								const isSorted = sort?.key === col.key;
								const sortIcon = !col.sortable
									? null
									: !isSorted
										? ChevronsUpDown
										: sort.direction === 'asc'
											? ChevronUp
											: ChevronDown;
								const hasFilter =
									col.filterable && (filters[col.key] ?? '').trim() !== '';
								return (
									<th
										key={col.key}
										style={{ width: col.width, textAlign: col.align ?? 'left' }}
										className={cx(styles.th, col.className)}
									>
										<div className={styles.headerCell}>
											<span className={styles.headerLabel}>{col.header}</span>
											{col.sortable && sortIcon && (
												<button
													type="button"
													className={cx(
														styles.headerIconBtn,
														isSorted && styles.headerIconBtnActive,
													)}
													onClick={() => toggleSort(col.key)}
													aria-label={`Ordenar por ${typeof col.header === 'string' ? col.header : col.key}`}
												>
													{renderIcon(sortIcon, 14)}
												</button>
											)}
											{col.filterable && (
												<div className={styles.filterContainer}>
													<button
														type="button"
														className={cx(
															styles.headerIconBtn,
															hasFilter && styles.headerIconBtnActive,
														)}
														onClick={() =>
															setOpenFilter((cur) =>
																cur === col.key ? null : col.key,
															)
														}
														aria-label={`Filtrar ${typeof col.header === 'string' ? col.header : col.key}`}
														aria-expanded={openFilter === col.key}
													>
														{renderIcon(SlidersHorizontal, 14)}
													</button>
													{openFilter === col.key && (
														<div
															ref={filterPopoverRef}
															className={styles.filterPopover}
															role="dialog"
														>
															<TextField
																name={`filter-${col.key}`}
																icon={Search}
																placeholder="Filtrar valor"
																value={filters[col.key] ?? ''}
																onChange={(e) =>
																	setFilterValue(col.key, e.target.value)
																}
																autoFocus
															/>
															<div className={styles.filterActions}>
																<Button
																	size="sm"
																	backgroundColor="ghost"
																	text="Limpar"
																	icon={X}
																	onClick={() => {
																		clearFilter(col.key);
																		setOpenFilter(null);
																	}}
																/>
																<Button
																	size="sm"
																	backgroundColor="primary"
																	text="Aplicar"
																	onClick={() => setOpenFilter(null)}
																/>
															</div>
														</div>
													)}
												</div>
											)}
										</div>
									</th>
								);
							})}
							{actions && actions.length > 0 && (
								<th className={cx(styles.th, styles.actionsTh)} aria-label="Ações" />
							)}
						</tr>
					</thead>

					<tbody>
						{isLoading &&
							Array.from({ length: skeletonCount }).map((_, idx) => (
								<tr key={`skeleton-${idx}`} className={styles.row}>
									{columns.map((col) => (
										<td
											key={col.key}
											className={styles.td}
											style={{ textAlign: col.align ?? 'left' }}
										>
											<span className={styles.skeleton} />
										</td>
									))}
									{actions && actions.length > 0 && (
										<td className={cx(styles.td, styles.actionsTd)}>
											<div className={styles.actions}>
												{actions.map((_a, i) => (
													<span
														key={i}
														className={cx(styles.skeleton, styles.skeletonAction)}
													/>
												))}
											</div>
										</td>
									)}
								</tr>
							))}

						{!isLoading && visible.length === 0 && (
							<tr>
								<td className={styles.empty} colSpan={colSpan}>
									{emptyText}
								</td>
							</tr>
						)}

						{!isLoading &&
							visible.map((row, idx) => {
								const key = rowKey ? rowKey(row, start + idx) : start + idx;
								return (
									<tr
										key={key}
										className={cx(styles.row, onRowClick && styles.rowClickable)}
										onClick={onRowClick ? () => onRowClick(row) : undefined}
									>
										{columns.map((col) => {
											const content = col.accessor
												? col.accessor(row)
												: ((row as Record<string, unknown>)[col.key] as ReactNode);
											return (
												<td
													key={col.key}
													className={cx(styles.td, col.className)}
													style={{ textAlign: col.align ?? 'left' }}
												>
													{content as ReactNode}
												</td>
											);
										})}
										{actions && actions.length > 0 && (
											<td className={cx(styles.td, styles.actionsTd)}>
												<div className={styles.actions}>
													{actions.map((action, i) => {
														if (action.isHidden?.(row)) return null;
														return (
															<button
																key={i}
																type="button"
																className={cx(
																	styles.actionBtn,
																	action.tone === 'danger' && styles.actionBtnDanger,
																)}
																onClick={(e) => {
																	e.stopPropagation();
																	action.onClick(row, e);
																}}
																disabled={action.isDisabled?.(row)}
																aria-label={action.label}
																title={action.label}
															>
																{renderIcon(action.icon, 16)}
															</button>
														);
													})}
												</div>
											</td>
										)}
									</tr>
								);
							})}
					</tbody>
				</table>
			</div>

			{!isLoading && filtered.length > 0 && (
				<div className={styles.pagination}>
					<span className={styles.paginationInfo}>
						{start + 1}–{Math.min(start + pageSize, filtered.length)} de{' '}
						{filtered.length}
					</span>
					<div className={styles.paginationControls}>
						<Button
							size="sm"
							backgroundColor="ghost"
							icon={ChevronLeft}
							aria-label="Página anterior"
							onClick={() => setPage((p) => Math.max(1, p - 1))}
							disabled={currentPage <= 1}
						/>
						<span className={styles.paginationPage}>
							{currentPage} / {totalPages}
						</span>
						<Button
							size="sm"
							backgroundColor="ghost"
							icon={ChevronRight}
							aria-label="Próxima página"
							onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
							disabled={currentPage >= totalPages}
						/>
					</div>
				</div>
			)}
		</div>
	);
}
