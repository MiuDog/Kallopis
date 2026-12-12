// 頂列的風格控制：內建設計包選單；修改過的設計包以膠囊標示改了幾個值。明暗屬於設計包，放在主題編輯頁。
import { themes } from '../kit';
import { modifiedCount, selectTheme, usePackage } from '../theme/store';
import { routeHref } from '../route';

export function ThemeBar() {
	const pkg = usePackage();
	const changed = modifiedCount(pkg);
	const isBuiltin = themes.some((t) => t.id === pkg.id);
	return (
		<div className="studio-themebar">
			<label className="studio-style-select">
				<span className="studio-visually-hidden">風格</span>
				<select value={isBuiltin ? pkg.id : ''} onChange={(e) => selectTheme(e.target.value)}>
					{!isBuiltin && <option value="">{pkg.name}（匯入）</option>}
					{themes.map((t) => (
						<option key={t.id} value={t.id}>
							{t.name}
						</option>
					))}
				</select>
			</label>
			{changed > 0 && (
				<a className="domain-pill studio-changed" href={routeHref({ page: 'theme' })}>
					已修改 {changed}
				</a>
			)}
		</div>
	);
}
