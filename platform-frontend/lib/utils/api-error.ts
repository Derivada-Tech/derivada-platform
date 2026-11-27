interface ApiErrorShape {
	status?: number;
	data?: {
		error?: string;
		message?: string;
		errors?: Record<string, string[]>;
	};
}

/** True when the call failed because the session lacks permission (403). */
export const isForbidden = (error: unknown): boolean =>
	(error as ApiErrorShape)?.status === 403;

/**
 * Maps a rejected API call to a user-facing message. The axios response
 * interceptor rejects with the response object, so errors expose `status`
 * and `data`. A 403 is always surfaced as an "insufficient permission"
 * message; otherwise we prefer the backend's `error`, then a
 * ValidationProblem `errors` map, then `message`.
 */
export const getApiErrorMessage = (
	error: unknown,
	fallback = 'Ocorreu um erro inesperado.',
): string => {
	const err = error as ApiErrorShape;

	if (err?.status === 403) {
		return 'Você não tem permissão para realizar esta ação.';
	}

	const data = err?.data;
	if (data?.error) return data.error;

	if (data?.errors) {
		const first = Object.values(data.errors).find(
			(messages) => Array.isArray(messages) && messages.length > 0,
		);
		if (first?.[0]) return first[0];
	}

	if (data?.message) return data.message;

	return fallback;
};
