// 改寫自 PactUI apps/catalog/src/MetaPanel.tsx（Apache-2.0）：顯示 Kit 規格的使用時機、規則、無障礙、可調參數與相關元件。
import { cssVarName } from '../../../kit/lib/package.mjs';
import { getComponent, type Contract } from '../kit';
import { navigate } from '../route';
import { useStudio } from '../theme/store';

function List({ title, items }: { title: string; items: string[] }) {
	if (!items.length) return null;
	return (
		<section className="klp-stack">
			<h3 className="klp-text klp-text--h4">{title}</h3>
			<ul className="studio-list">
				{items.map((t) => <li key={t} className="klp-text klp-text--body">{t}</li>)}
			</ul>
		</section>
	);
}

export function MetaPanel({ contract }: { contract: Contract }) {
	const { state, resolved } = useStudio();
	return (
		<div className="klp-stack klp-stack--loose studio-meta">
			<section className="klp-stack">
				<h3 className="klp-text klp-text--h4">語意</h3>
				<p className="klp-text klp-text--body">{contract.semantics}</p>
			</section>
			<List title="何時使用" items={contract.whenToUse} />
			<List title="何時不用" items={contract.whenNotToUse} />
			<List title="規則" items={contract.rules} />
			<List title="無障礙" items={contract.a11y} />
			<List title="行為（由宿主實作）" items={contract.behavior} />
			<section className="klp-stack">
				<h3 className="klp-text klp-text--h4">響應式</h3>
				<p className="klp-text klp-text--body">{contract.responsive}</p>
			</section>
			<section className="klp-stack">
				<div className="studio-section__head">
					<h3 className="klp-text klp-text--h4">可調參數</h3>
					{contract.params.length > 0 && <button type="button" className="klp-button klp-button--sm klp-button--ghost" onClick={() => navigate({ page: 'theme' })}>編輯</button>}
				</div>
				{contract.params.length === 0 ? (
					<p className="klp-text klp-text--caption klp-text--muted">沒有專屬參數，只使用公開 token。</p>
				) : (
					<div className="klp-table-scroll">
						<table className="klp-table">
							<thead><tr><th scope="col">參數</th><th scope="col">目前值</th></tr></thead>
							<tbody>
								{contract.params.map((p) => (
									<tr key={p}>
										<td><code className="klp-text klp-text--code">{cssVarName(p)}</code>{p in state.overrides && <> <span className="klp-badge klp-badge--info">已改</span></>}</td>
										<td><code className="klp-text klp-text--code">{resolved.get(p)?.css}</code></td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</section>
			<section className="klp-stack">
				<h3 className="klp-text klp-text--h4">引用的 token（{contract.tokens.length}）</h3>
				<p className="klp-text klp-text--caption klp-text--muted studio-wrap">{contract.tokens.map((t) => cssVarName(t)).join('　')}</p>
			</section>
			{contract.related.length > 0 && (
				<section className="klp-stack">
					<h3 className="klp-text klp-text--h4">相關元件</h3>
					<div className="klp-row studio-wrap-row">
						{contract.related.map((id) => (
							<button key={id} type="button" className="klp-button klp-button--sm" onClick={() => navigate({ page: 'component', id })}>{getComponent(id)?.title ?? id}</button>
						))}
					</div>
				</section>
			)}
			<List title="與舊 React 的差異" items={contract.parity} />
		</div>
	);
}
