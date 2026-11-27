import type { Metadata } from 'next';
import { Inter, Manrope } from 'next/font/google';
import Providers from './providers';
import './globals.scss';;

const inter = Inter({
	variable: '--font-inter',
	subsets: ['latin'],
	display: 'swap',
});

const manrope = Manrope({
	variable: '--font-manrope',
	subsets: ['latin'],
	display: 'swap',
});

export const metadata: Metadata = {
	title: 'Derivada Serviços Elétricos',
	description: 'Plataforma de gestão de serviços elétricos.',
};

export default function RootLayout({
	children,
}: Readonly<{ children: React.ReactNode }>) {
	return (
		<html lang="pt-BR" suppressHydrationWarning>
			<head>
				<script
					dangerouslySetInnerHTML={{
						__html: `
							(function() {
								try {
									var savedTheme = localStorage.getItem('theme') || 'dark';
									document.documentElement.setAttribute('data-theme', savedTheme);
								} catch (e) {}
							})();
						`,
					}}
				/>
			</head>
			<body className={`${inter.variable} ${manrope.variable}`}>
				<Providers>{children}</Providers>
			</body>
		</html>
	);
}
