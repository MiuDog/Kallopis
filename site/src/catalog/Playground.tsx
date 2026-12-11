// 改寫自 PactUI apps/catalog/src/Playground.tsx（Apache-2.0）：控制項由 Kit 規格的 props 產生，預覽與原始碼都由 renderTemplate 輸出。
import { useMemo, useState } from 'react';
import { renderTemplate } from '../../../kit/lib/contract.mjs';
import type { Contract } from '../kit';
import { CodeBlock } from './ExampleView';
import { ViewportFrame, type Viewport } from './ViewportFrame';

type Values = Record<string, string | boolean>;

function initialValues(contract: Contract): Values {
	return Object.fromEntries(Object.entries(contract.props).map(([name, prop]) => [name, prop.default ?? (prop.type === 'boolean' ? false : '')]));
}

export function Playground({ contract, viewport }: { contract: Contract; viewport: Viewport }) {
	const [values, setValues] = useState<Values>(() => initialValues(contract));
	const html = useMemo(() => renderTemplate(contract, values) as string, [contract, values]);
	const set = (name: string, value: string | boolean) => setValues((s) => ({ ...s, [name]: value }));
	const entries = Object.entries(contract.props);
	return (
		<section className="studio-section" aria-labelledby="pg-h">
			<div className="studio-section__head">
				<h2 id="pg-h" className="klp-text klp-text--h3">Playground</h2>
				<button type="button" className="klp-button klp-button--sm klp-button--ghost" onClick={() => setValues(initialValues(contract))}>重設</button>
			</div>
			<div className="studio-playground">
				<div className="studio-playground__stage">
					<ViewportFrame viewport={viewport} label={`${contract.title} playground`}>
						<div className="studio-canvas" dangerouslySetInnerHTML={{ __html: html }} />
					</ViewportFrame>
					<CodeBlock code={html} />
				</div>
				<form className="klp-stack studio-playground__controls" aria-label={`${contract.title} 屬性`} onSubmit={(e) => e.preventDefault()}>
					{entries.length === 0 && <p className="klp-text klp-text--caption klp-text--muted">這個元件沒有可調屬性，請看上方範例。</p>}
					{entries.map(([name, prop]) => {
						const id = `pg-${contract.id}-${name}`;
						const value = values[name];
						if (prop.type === 'boolean') {
							return (
								<label className="klp-choice" key={name}>
									<input type="checkbox" checked={value === true} onChange={(e) => set(name, e.target.checked)} />
									<span>{prop.label}</span>
								</label>
							);
						}
						if (prop.type === 'enum') {
							return (
								<div className="klp-field klp-select" key={name}>
									<label className="klp-field__label" htmlFor={id}>{prop.label}</label>
									<select id={id} value={String(value)} onChange={(e) => set(name, e.target.value)}>
										{Object.keys(prop.options ?? {}).map((option) => <option key={option} value={option}>{option}</option>)}
									</select>
								</div>
							);
						}
						return (
							<div className="klp-field" key={name}>
								<label className="klp-field__label" htmlFor={id}>{prop.label}</label>
								<input id={id} value={String(value)} onChange={(e) => set(name, e.target.value)} />
							</div>
						);
					})}
				</form>
			</div>
		</section>
	);
}
