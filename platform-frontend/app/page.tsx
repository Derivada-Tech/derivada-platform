'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getToken } from '@/lib/api';
import { isTokenExpired } from '@/lib/utils/jwt';

export default function Home() {
	const router = useRouter();

	useEffect(() => {
		const token = getToken();
		if (token && !isTokenExpired(token)) {
			router.replace('/dashboard');
		} else {
			router.replace('/login');
		}
	}, [router]);

	return null;
}
