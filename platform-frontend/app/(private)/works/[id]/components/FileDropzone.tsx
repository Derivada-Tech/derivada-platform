'use client';

import { useId, useRef, useState } from 'react';
import { FileUp, X } from 'lucide-react';
import { toast } from 'sonner';
import styles from './FileDropzone.module.scss';

const ACCEPTED_EXTENSIONS = ['.dwg', '.dxf'];

function hasAcceptedExtension(name: string) {
	const lower = name.toLowerCase();
	return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

interface FileDropzoneProps {
	file: File | null;
	onSelect: (file: File | null) => void;
	disabled?: boolean;
}

export function FileDropzone({ file, onSelect, disabled = false }: FileDropzoneProps) {
	const inputId = useId();
	const inputRef = useRef<HTMLInputElement>(null);
	const [isDragging, setIsDragging] = useState(false);

	const handleFiles = (files: FileList | null) => {
		const picked = files?.[0];
		if (!picked) return;

		if (!hasAcceptedExtension(picked.name)) {
			toast.error('Formato não suportado. Selecione um arquivo .dwg ou .dxf.');
			return;
		}
		onSelect(picked);
	};

	const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
		event.preventDefault();
		setIsDragging(false);
		if (disabled) return;
		handleFiles(event.dataTransfer.files);
	};

	const handleClear = (event: React.MouseEvent<HTMLButtonElement>) => {
		event.preventDefault();
		event.stopPropagation();
		onSelect(null);
		if (inputRef.current) inputRef.current.value = '';
	};

	return (
		<label
			htmlFor={inputId}
			className={[
				styles.dropzone,
				isDragging ? styles.dragging : '',
				disabled ? styles.disabled : '',
			]
				.filter(Boolean)
				.join(' ')}
			onDragOver={(event) => {
				event.preventDefault();
				if (!disabled) setIsDragging(true);
			}}
			onDragLeave={() => setIsDragging(false)}
			onDrop={handleDrop}
		>
			<input
				id={inputId}
				ref={inputRef}
				type="file"
				accept=".dwg,.dxf"
				className={styles.input}
				disabled={disabled}
				onChange={(event) => handleFiles(event.target.files)}
			/>

			<span className={styles.icon} aria-hidden="true">
				<FileUp size={26} />
			</span>

			{file ? (
				<div className={styles.fileRow}>
					<span className={styles.fileName} title={file.name}>
						{file.name}
					</span>
					<button
						type="button"
						className={styles.clear}
						onClick={handleClear}
						disabled={disabled}
						aria-label="Remover arquivo"
					>
						<X size={16} />
					</button>
				</div>
			) : (
				<>
					<span className={styles.primaryText}>
						Arraste o arquivo aqui ou{' '}
						<span className={styles.link}>clique para selecionar</span>
					</span>
					<span className={styles.hint}>Apenas arquivos .dwg ou .dxf</span>
				</>
			)}
		</label>
	);
}
