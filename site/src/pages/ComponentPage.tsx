// 元件頁：說明、所有範例與狀態（由規格 HTML 渲染）、Playground。
import type { Contract } from '../kit';
import { ExampleView } from '../catalog/ExampleView';
import { Playground } from '../catalog/Playground';
import type { Viewport } from '../catalog/ViewportFrame';

export function ComponentPage({ contract, viewport }: { contract: Contract; viewport: Viewport }) {
	return (
		<div className="klp-stack klp-stack--loose studio-page">
			<p className="klp-text klp-text--lead">{contract.purpose}</p>
			<section className="studio-section" aria-labelledby="ex-h">
				<h2 id="ex-h" className="klp-text klp-text--h3">範例</h2>
				<div className="studio-examples">
					{contract.examples.map((e) => <ExampleView key={e.id} title={e.title} note={e.note} html={e.html} viewport={viewport} />)}
				</div>
			</section>
			{contract.states.length > 0 && (
				<section className="studio-section" aria-labelledby="st-h">
					<h2 id="st-h" className="klp-text klp-text--h3">狀態</h2>
					<p className="klp-text klp-text--caption klp-text--muted">靜態展示用 is-hover、is-focus class 固定狀態；實際使用時由瀏覽器的 :hover、:focus-visible 觸發。</p>
					<div className="studio-examples">
						{contract.states.map((e) => <ExampleView key={e.id} title={e.title} note={e.note} html={e.html} viewport={viewport} />)}
					</div>
				</section>
			)}
			<Playground key={contract.id} contract={contract} viewport={viewport} />
		</div>
	);
}
