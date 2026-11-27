import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractCad, extractMaterials } from '../fetchers/cad';
import { isForbidden } from '../utils/api-error';

// The API client's response interceptor throws the response object itself
// ({ status, data }), not an AxiosError — map that shape to a friendly message.
type ApiErrorLike = {
	status?: number;
	data?: unknown;
};

export const mapCadError = (error: unknown): string => {
	const err = (error ?? {}) as ApiErrorLike;
	const { status, data } = err;

	if (status === 400) {
		// 400 body is a plain string (no file / unsupported extension).
		if (typeof data === 'string' && data.trim()) return data;
		return 'Arquivo inválido ou não suportado. Envie um arquivo .dwg ou .dxf.';
	}

	if (status === 500) {
		// 500 is ProblemDetails JSON — surface a friendly message.
		const detail =
			data && typeof data === 'object'
				? ((data as Record<string, unknown>).detail as string | undefined)
				: undefined;
		return detail
			? `Não foi possível ler o arquivo CAD: ${detail}`
			: 'Não foi possível ler o arquivo CAD. Verifique se o desenho é válido.';
	}

	if (typeof status === 'number') {
		return 'Falha ao processar o arquivo CAD. Tente novamente.';
	}

	return 'Falha de conexão ao processar o arquivo.';
};

export const useExtractMaterials = () =>
	useMutation({
		mutationFn: (file: File) => extractMaterials(file),
		onError: (error) => {
			if (isForbidden(error)) return;
			toast.error(mapCadError(error));
		},
	});

export const useExtractCad = () =>
	useMutation({
		mutationFn: (file: File) => extractCad(file),
		onError: (error) => {
			if (isForbidden(error)) return;
			toast.error(mapCadError(error));
		},
	});
