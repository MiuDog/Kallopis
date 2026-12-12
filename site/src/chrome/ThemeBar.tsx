// 頂列的主題控制：內建設計包選單與明暗模式。修改過的設計包以徽章標示改了幾個值。
import { themes, type Scheme } from '../kit';
import { modifiedCount, selectTheme, setMeta, usePackage } from '../theme/store';
import { routeHref } from '../route';

const SCHEMES: { id: Scheme; label: string }[] = [
	{ id: 'auto', label: '跟隨系統' },
	{ id: 'light', label: '淺色' },
	{ id: 'dark', label: '深色' },
];

export function ThemeBar() {
	const pkg = usePackage();
	const changed = modifiedCount(pkg);
	const isBuiltin = themes.some((t) => t.id === pkg.id);
	return (
		<div className="studio-themebar">
			<label className="studio-inline-field">
				<span className="studio-muted">主題</span>
				<select className="select select-sm" value={isBuiltin ? pkg.id : ''} onChange={(e) => selectTheme(e.target.value)}>
					{!isBuiltin && <option value="">{pkg.name}（匯入）</option>}
					{themes.map((t) => (
						<option key={t.id} value={t.id}>
							{t.name}
						</option>
					))}
				</select>
			</label>
			<div className="segmented segmented-sm" role="radiogroup" aria-label="明暗">
				{SCHEMES.map((s) => (
					<label className="segmented-item" key={s.id}>
						<input type="radio" className="segmented-input" name="studio-scheme" value={s.id} checked={(pkg.scheme ?? 'auto') === s.id} onChange={() => setMeta({ scheme: s.id })} />
						{s.label}
					</label>
				))}
			</div>
			{changed > 0 && (
				<a className="badge badge-info badge-dot" href={routeHref({ page: 'theme' })}>
					已修改 {changed} 個值
				</a>
			)}
		</div>
	);
}
