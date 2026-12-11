// 改寫自 PactUI apps/catalog/src/route.ts（Apache-2.0）：hash 路由，GitHub Pages 不需伺服器改寫即可開啟深層連結與重新整理。
import { useSyncExternalStore } from 'react';

export type Route = { page: 'component'; id: string } | { page: 'foundations' } | { page: 'theme' } | { page: 'export' };

export function parseRoute(hash: string): Route {
	const h = hash.replace(/^#\/?/, '');
	if (h === 'theme') return { page: 'theme' };
	if (h === 'export') return { page: 'export' };
	const m = /^components\/(.+)$/.exec(h);
	if (m) return { page: 'component', id: decodeURIComponent(m[1]!) };
	return { page: 'foundations' };
}

export function routeHref(r: Route): string {
	if (r.page === 'component') return `#/components/${encodeURIComponent(r.id)}`;
	return r.page === 'foundations' ? '#/' : `#/${r.page}`;
}

const subscribe = (cb: () => void) => {
	window.addEventListener('hashchange', cb);
	return () => window.removeEventListener('hashchange', cb);
};

export function useRoute(): Route {
	const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '');
	return parseRoute(hash);
}

export function navigate(r: Route) {
	window.location.hash = routeHref(r);
}
