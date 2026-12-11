// 總覽：內建主題、目前主題的色彩、字級、間距、圓角與其他 token。值全部取自 store 解析後的結果。
import { cssVarName } from '../../../kit/lib/package.mjs';
import { components, themes, tokens } from '../kit';
import { navigate } from '../route';
import { selectTheme, useStudio } from '../theme/store';

const GROUP_LABELS: Record<string, string> = {
	color: '色彩', font: '字型與字級', space: '間距', size: '尺寸', radius: '圓角', border: '邊框', opacity: '不透明度', shadow: '陰影', duration: '時間', easing: '曲線', components: '元件參數',
};

export function FoundationsPage() {
	const { state, resolved } = useStudio();
	const groups = Object.keys(GROUP_LABELS).map((g) => ({ id: g, label: GROUP_LABELS[g]!, items: tokens.filter((t) => t.path.split('.')[0] === g) }));
	return (
		<div className="klp-stack klp-stack--loose studio-page">
			<p className="klp-text klp-text--lead">Kallopis Kit 共有 {components.length} 個元件、{tokens.length} 個公開 token、{themes.length} 個內建設計包。所有元件只引用這些 token，換主題時外觀一起改變。</p>
			<section className="studio-section" aria-labelledby="themes-h">
				<h2 id="themes-h" className="klp-text klp-text--h3">內建主題</h2>
				<div className="studio-theme-grid">
					{themes.map((t) => (
						<button key={t.id} type="button" className="klp-list__item" aria-pressed={state.pkg.id === t.id} onClick={() => selectTheme(t.id)}>
							<span className="klp-text klp-text--body-strong">{t.name}</span>
							<span className="klp-text klp-text--caption klp-text--muted">{t.id} · {t.base === 'dark' ? '深色' : '淺色'}</span>
						</button>
					))}
				</div>
			</section>
			{groups.map((g) => (
				<section key={g.id} className="studio-section" aria-labelledby={`g-${g.id}`}>
					<h2 id={`g-${g.id}`} className="klp-text klp-text--h3">{g.label}<span className="klp-text klp-text--caption klp-text--muted"> · {g.items.length}</span></h2>
					<div className="klp-table-scroll">
						<table className="klp-table">
							<thead><tr><th scope="col">Token</th><th scope="col">目前值</th><th scope="col">說明</th><th scope="col">使用元件</th></tr></thead>
							<tbody>
								{g.items.map((t) => {
									const entry = resolved.get(t.path);
									return (
										<tr key={t.path}>
											<td>
												<span className="studio-token-name">
													{t.type === 'color' && <span className="studio-swatch" style={{ background: `var(${cssVarName(t.path)})` }} aria-hidden="true" />}
													<code className="klp-text klp-text--code">{cssVarName(t.path)}</code>
												</span>
											</td>
											<td><code className="klp-text klp-text--code studio-wrap">{entry?.css}</code></td>
											<td className="klp-text klp-text--caption">{t.description}</td>
											<td>
												<div className="klp-row studio-wrap-row">
													{t.usedBy.slice(0, 4).map((id) => <button key={id} type="button" className="klp-button klp-button--xs klp-button--ghost" onClick={() => navigate({ page: 'component', id })}>{id}</button>)}
													{t.usedBy.length > 4 && <span className="klp-text klp-text--caption klp-text--muted">+{t.usedBy.length - 4}</span>}
												</div>
											</td>
										</tr>
									);
								})}
							</tbody>
						</table>
					</div>
				</section>
			))}
		</div>
	);
}
