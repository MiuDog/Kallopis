// 頂列的風格控制：Kallopis 下拉選單列出內建設計包（Kallopis 風格與 Master UI 分組）；修改過的設計包以膠囊標示改了幾個值。
// 明暗屬於設計包，放在主題編輯頁。
import { useMemo } from 'react';
import { themes } from '../kit';
import { modifiedCount, selectTheme, usePackage } from '../theme/store';
import { routeHref } from '../route';
import { Dropdown, type DropdownGroup } from './Dropdown';

const isMasterUi = (id: string) => /^(moonstone|paper)(-|$)/.test(id);

export function ThemeBar() {
	const pkg = usePackage();
	const changed = modifiedCount(pkg);
	const isBuiltin = themes.some((t) => t.id === pkg.id);
	const groups = useMemo<DropdownGroup[]>(() => {
		const list: DropdownGroup[] = [
			{ label: 'Kallopis 風格', options: themes.filter((t) => !isMasterUi(t.id)).map((t) => ({ value: t.id, label: t.name })) },
			{ label: 'Master UI', options: themes.filter((t) => isMasterUi(t.id)).map((t) => ({ value: t.id, label: t.name })) },
		];
		if (!isBuiltin) list.unshift({ label: '匯入', options: [{ value: pkg.id, label: pkg.name }] });
		return list;
	}, [isBuiltin, pkg.id, pkg.name]);
	return (
		<div className="studio-themebar">
			<Dropdown className="studio-style-dd" label="風格" value={pkg.id} groups={groups} onChange={(id) => themes.some((t) => t.id === id) && selectTheme(id)} />
			{changed > 0 && (
				<a className="domain-pill studio-changed" href={routeHref({ page: 'theme' })}>
					已修改 {changed}
				</a>
			)}
		</div>
	);
}
