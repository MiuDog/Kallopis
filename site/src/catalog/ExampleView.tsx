// 預覽唯一的渲染方式：把 Kit 規格中的 HTML 片段原樣插入，並附可複製的原始碼。不為元件手寫預覽。
import { useState } from 'react';
import type { Viewport } from './ViewportFrame';
import { ViewportFrame } from './ViewportFrame';

export function CopyButton({ text, label = '複製' }: { text: string; label?: string }) {
	const [copied, setCopied] = useState(false);
	return (
		<button
			type="button"
			className="klp-button klp-button--sm klp-button--ghost"
			onClick={async () => {
				try {
					await navigator.clipboard.writeText(text);
					setCopied(true);
					setTimeout(() => setCopied(false), 1500);
				} catch {
					setCopied(false);
				}
			}}
		>
			{copied ? '已複製' : label}
		</button>
	);
}

export function CodeBlock({ code }: { code: string }) {
	return (
		<div className="studio-code">
			<div className="studio-code__bar">
				<span className="klp-text klp-text--caption klp-text--muted">HTML</span>
				<CopyButton text={code} />
			</div>
			<pre className="klp-text klp-text--code"><code>{code}</code></pre>
		</div>
	);
}

export function ExampleView({ title, note, html, viewport, showCode = true }: { title: string; note?: string; html: string; viewport: Viewport; showCode?: boolean }) {
	return (
		<figure className="studio-example">
			<figcaption className="klp-text klp-text--caption klp-text--muted">
				{title}
				{note ? `｜${note}` : ''}
			</figcaption>
			<ViewportFrame viewport={viewport} label={title}>
				<div className="studio-canvas" dangerouslySetInnerHTML={{ __html: html }} />
			</ViewportFrame>
			{showCode && <CodeBlock code={html} />}
		</figure>
	);
}
