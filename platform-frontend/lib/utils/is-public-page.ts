import UrlPattern from 'url-pattern';

const PUBLIC_PAGES = [
	'/',
	'/login',
	'/signup',
	'/signup/:token',
	'/employee/login',
	'/employee/accept-invite',
	'/403',
	'/404',
];

export default function isPublicPage(pathname: string) {
	for (const page of PUBLIC_PAGES) {
		const pattern = new UrlPattern(page);

		if (!pattern.match(pathname)) {
			continue;
		}

		return true;
	}

	return false;
}
