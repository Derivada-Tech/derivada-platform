'use client';

import {
	MutationCache,
	QueryClient,
	QueryClientProvider,
} from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useState } from 'react';
import { isForbidden } from '@/lib/utils/api-error';
import { toastForbidden } from '@/lib/utils/notify';

export default function Providers({ children }: { children: React.ReactNode }) {
	const [client] = useState(
		() =>
			new QueryClient({
				// Any mutating call that comes back 403 surfaces the custom
				// "insufficient permission" alert, app-wide.
				mutationCache: new MutationCache({
					onError: (error) => {
						if (isForbidden(error)) toastForbidden();
					},
				}),
				defaultOptions: {
					queries: {
						retry: 1,
						refetchOnWindowFocus: false,
					},
				},
			}),
	);

	return (
		<QueryClientProvider client={client}>
			{children}
			<Toaster
    			theme="system" // Seguindo o tema do SO
    			position="top-right"
    			toastOptions={{
        			style: {
           				 background: 'var(--input-bg)',
            			border: '1px solid var(--border)',
            			color: 'var(--foreground)',
        		},
    			}}
			/>
		</QueryClientProvider>
	);
}
