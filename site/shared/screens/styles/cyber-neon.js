// 霓虹電競：直播控制台，直播畫面、即時聊天、音量與場景切換。
import './cyber-neon.css';
import { art, icon, playerBar, tr } from '../ui.js';

export default {
	title: { en: 'Stream control room', 'zh-Hant': '直播控制台' },
	html(lang, ns) {
		const t = tr(lang);
		const chat = [['Nova', t('that clutch was insane', '剛剛那波逆轉太扯了')], ['Rin', t('GG! clip it', 'GG！快剪起來')], ['Echo', t('raid incoming from @pixelhaus', '@pixelhaus 帶人來突襲了')]];
		const scenes = [t('Gameplay', '遊戲畫面'), t('Just chatting', '聊天'), t('Be right back', '稍候回來'), t('Ending', '結尾')];
		const levels = [[t('Mic', '麥克風'), 'mic', 0.62], [t('Game', '遊戲'), 'volume', 0.48], [t('Music', '音樂'), 'volume', 0.3]];
		return `
		<div class="kp-scr-cn">
			<header class="kp-scr-cn-top kp-scr-row kp-scr-spread">
				<div class="kp-scr-row"><span class="badge badge-live badge-danger">LIVE</span><strong>${t('Ranked night — road to Diamond', '排位之夜：衝鑽石')}</strong></div>
				<div class="kp-scr-row kp-scr-figures"><span class="kp-scr-row">${icon('user')}2,418</span><span class="kp-scr-muted">02:14:37</span><button type="button" class="btn btn-sm btn-danger">${t('End stream', '結束直播')}</button></div>
			</header>
			<main class="kp-scr-cn-main kp-scr-stack">
				<figure class="figure kp-scr-cn-video">${art(ns, 'stage', t('Live preview', '直播預覽'), ['brand', 'info', 'ink'])}</figure>
				${playerBar(t('Replay buffer', '回放緩衝'), '1:58:02', '2:14:37', 88, t)}
				<div class="kp-scr-cn-scenes" role="radiogroup" aria-label="${t('Scenes', '場景')}">${scenes.map((s, i) => `<label class="chip"><input type="radio" class="chip-input" name="${ns}-scene" ${i === 0 ? 'checked' : ''}>${s}</label>`).join('')}</div>
			</main>
			<aside class="kp-scr-cn-side kp-scr-stack">
				<section class="kp-scr-stack" aria-label="${t('Audio', '音訊')}">
					${levels.map(([n, i, l]) => `<div class="kp-scr-cn-level">${icon(i)}<span>${n}</span><div class="waveform waveform-sm" style="--waveform-progress: ${l}">${[0.3, 0.6, 0.9, 0.5, 0.8, 0.4, 0.7, 0.3, 0.6, 0.5, 0.9, 0.4].map((v) => `<span class="waveform-bar" style="--level: ${v}"></span>`).join('')}</div></div>`).join('')}
				</section>
				<section class="kp-scr-cn-chat kp-scr-stack" aria-label="${t('Chat', '聊天室')}">
					<ol class="kp-scr-stack kp-scr-cn-msgs">${chat.map(([who, text]) => `<li class="message"><span class="avatar avatar-sm message-avatar" role="img" aria-label="${who}">${who[0]}</span><div class="message-bubble"><strong>${who}</strong> ${text}</div></li>`).join('')}
						<li class="message message-sent"><div class="message-bubble">${t('Thanks for the raid, welcome in!', '謝謝突襲，歡迎大家！')}</div><span class="message-meta">${t('Pinned', '已置頂')}</span></li>
					</ol>
					<div class="reaction-group" role="group" aria-label="${t('Reactions', '反應')}">${[['🔥', 128], ['😂', 41], ['💜', 77]].map(([e, n], i) => `<label class="reaction" style="--count: ${n}"><input type="checkbox" class="reaction-input" aria-label="${e} ${n}" ${i === 0 ? 'checked' : ''}><span class="reaction-emoji" aria-hidden="true">${e}</span><span class="reaction-count" aria-hidden="true"></span></label>`).join('')}</div>
					<label class="input-group input-group-sm"><input class="input-group-field" placeholder="${t('Send a message', '傳送訊息')}" aria-label="${t('Send a message', '傳送訊息')}"><span class="input-group-addon">${icon('share')}</span></label>
				</section>
			</aside>
		</div>`;
	},
};
