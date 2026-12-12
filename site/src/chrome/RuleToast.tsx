// 規則提示：修改違反 R1～R8 被拒絕時，在畫面右下角跳出提示，列出規則編號與差距（Studio v2 規格 SV-04）。
// 不佔風格面板的位置；按「知道了」關閉，8 秒後自動收起（滑過或聚焦時暫停）。
import { useEffect, useState } from 'react';
import { RULES } from '../../../kit/lib/rules.mjs';
import { clearRejection, useRejection } from '../theme/store';

const AUTO_HIDE_MS = 8000;

export function RuleToast() {
	const rejection = useRejection();
	const [paused, setPaused] = useState(false);
	useEffect(() => {
		if (!rejection || paused) return;
		const timer = setTimeout(clearRejection, AUTO_HIDE_MS);
		return () => clearTimeout(timer);
	}, [rejection, paused]);
	if (!rejection) return null;
	const rules = rejection.rules.length ? rejection.rules : null;
	return (
		<div
			className="studio-toast"
			role="alert"
			onPointerEnter={() => setPaused(true)}
			onPointerLeave={() => setPaused(false)}
			onFocus={() => setPaused(true)}
			onBlur={() => setPaused(false)}
		>
			<div className="studio-toast-head">
				<strong>沒有套用「{rejection.what}」</strong>
				<button type="button" className="studio-text-btn" onClick={clearRejection}>
					知道了
				</button>
			</div>
			<ul>
				{rules
					? [...new Map(rules.map((v) => [`${v.rule}${v.tokens.join()}`, v])).values()].slice(0, 4).map((v) => (
							<li key={v.message}>
								<b title={(RULES as Record<string, string>)[v.rule]}>{v.rule}</b> {v.message.replace(/^R\d（[^）]*）：|^R\d：/, '')}
							</li>
						))
					: rejection.errors.slice(0, 4).map((e) => <li key={e}>{e}</li>)}
			</ul>
		</div>
	);
}
