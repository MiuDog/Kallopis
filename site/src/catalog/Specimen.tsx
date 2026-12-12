// 主題樣本板：一次排出最能看出材質的幾個元件，編輯 token 時即時反映。首頁與主題頁共用。
import { getContract } from '../kit';
import { Stage } from './Stage';

const SPECIMEN = ['button', 'segmented', 'input', 'switch', 'badge', 'alert', 'tabs', 'card', 'stat', 'chip', 'progress', 'table'];

const html = SPECIMEN.map((name) => getContract(name))
	.filter((c) => c !== undefined)
	.map((c) => `<figure class="studio-specimen-cell" data-name="${c.name}"><figcaption>${c.title}</figcaption>${c.example}</figure>`)
	.join('\n');

export function Specimen({ compact = false }: { compact?: boolean }) {
	return <Stage html={html} label="主題樣本" className={`studio-specimen${compact ? ' studio-specimen-compact' : ''}`} />;
}
