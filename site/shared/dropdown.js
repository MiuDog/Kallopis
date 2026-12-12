// Kallopis 下拉選單：取代原生 <select>，讓選單外觀與網站外框一致。首頁與 Studio 共用。
// 無障礙：按鈕開啟 listbox（aria-activedescendant 標示目前項目）；
// 方向鍵、Home／End 移動，Enter／空白鍵選取，Esc 關閉並回到按鈕，輸入字母跳到開頭相符的項目。
let uid = 0;

/**
 * @param {HTMLElement} host 放置選單的容器（內容會被取代）
 * @param {{ label: string, value: string, groups: { label?: string, options: { value: string, label: string }[] }[], onChange: (value: string) => void }} config
 */
export function createDropdown(host, config) {
	const id = `kp-dd-${++uid}`;
	let { value, groups, onChange, label } = config;
	let open = false;
	let active = -1;
	let typed = '';
	let typedAt = 0;

	host.classList.add('kp-dd');
	host.innerHTML = `
		<button type="button" class="kp-dd-trigger" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-list">
			<span class="kp-dd-value"></span>
			<svg class="kp-dd-caret" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
		</button>
		<div class="kp-dd-menu" id="${id}-list" role="listbox" tabindex="-1" hidden></div>`;
	const trigger = host.querySelector('.kp-dd-trigger');
	const menu = host.querySelector('.kp-dd-menu');
	const options = () => [...menu.querySelectorAll('[role="option"]')];
	const flat = () => groups.flatMap((g) => g.options);

	function paint() {
		trigger.setAttribute('aria-label', label);
		menu.setAttribute('aria-label', label);
		host.querySelector('.kp-dd-value').textContent = flat().find((o) => o.value === value)?.label ?? '';
		let i = 0;
		menu.innerHTML = groups
			.map((g, gi) => {
				const items = g.options
					.map((o) => `<div class="kp-dd-opt" role="option" id="${id}-${i++}" data-value="${encodeURIComponent(o.value)}" aria-selected="${o.value === value}"><span>${escapeHtml(o.label)}</span><svg class="kp-dd-check" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`)
					.join('');
				return g.label ? `<div class="kp-dd-group" role="group" aria-labelledby="${id}-g${gi}"><div class="kp-dd-group-label" id="${id}-g${gi}">${escapeHtml(g.label)}</div>${items}</div>` : items;
			})
			.join('');
	}

	function setActive(i) {
		const all = options();
		if (!all.length) return;
		active = (i + all.length) % all.length;
		all.forEach((el, n) => el.classList.toggle('is-active', n === active));
		menu.setAttribute('aria-activedescendant', all[active].id);
		all[active].scrollIntoView({ block: 'nearest' });
	}

	function show() {
		if (open) return;
		open = true;
		menu.hidden = false;
		trigger.setAttribute('aria-expanded', 'true');
		host.classList.add('is-open');
		// 選單往下放不下時改往上展開
		const room = innerHeight - trigger.getBoundingClientRect().bottom;
		host.classList.toggle('opens-up', room < Math.min(menu.scrollHeight, 360) + 16 && trigger.getBoundingClientRect().top > room);
		setActive(Math.max(0, options().findIndex((el) => el.getAttribute('aria-selected') === 'true')));
		menu.focus({ preventScroll: true });
		document.addEventListener('pointerdown', outside, true);
	}

	function hide(focusTrigger = true) {
		if (!open) return;
		open = false;
		menu.hidden = true;
		trigger.setAttribute('aria-expanded', 'false');
		host.classList.remove('is-open');
		document.removeEventListener('pointerdown', outside, true);
		if (focusTrigger) trigger.focus();
	}

	function choose(i) {
		const el = options()[i];
		if (!el) return;
		const next = decodeURIComponent(el.dataset.value);
		hide();
		if (next !== value) {
			value = next;
			paint();
			onChange(next);
		}
	}

	function outside(e) {
		if (!host.contains(e.target)) hide(false);
	}

	trigger.addEventListener('click', () => (open ? hide() : show()));
	trigger.addEventListener('keydown', (e) => {
		if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
			e.preventDefault();
			show();
			if (e.key === 'ArrowUp') setActive(options().length - 1);
		}
	});
	menu.addEventListener('keydown', (e) => {
		const n = options().length;
		if (e.key === 'ArrowDown') setActive(active + 1);
		else if (e.key === 'ArrowUp') setActive(active - 1);
		else if (e.key === 'Home') setActive(0);
		else if (e.key === 'End') setActive(n - 1);
		else if (e.key === 'PageDown') setActive(Math.min(n - 1, active + 8));
		else if (e.key === 'PageUp') setActive(Math.max(0, active - 8));
		else if (e.key === 'Enter' || e.key === ' ') choose(active);
		else if (e.key === 'Escape') hide();
		else if (e.key === 'Tab') return hide(false);
		else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
			const now = Date.now();
			typed = now - typedAt > 700 ? e.key.toLowerCase() : typed + e.key.toLowerCase();
			typedAt = now;
			const all = options();
			const start = typed.length === 1 ? active + 1 : active;
			for (let k = 0; k < all.length; k++) {
				const idx = (start + k) % all.length;
				if (all[idx].textContent.trim().toLowerCase().startsWith(typed)) return setActive(idx);
			}
			return;
		} else return;
		e.preventDefault();
	});
	menu.addEventListener('pointermove', (e) => {
		const el = e.target.closest('[role="option"]');
		if (el) setActive(options().indexOf(el));
	});
	menu.addEventListener('click', (e) => {
		const el = e.target.closest('[role="option"]');
		if (el) choose(options().indexOf(el));
	});

	paint();
	return {
		update(next) {
			({ value = value, groups = groups, onChange = onChange, label = label } = next);
			paint();
			if (open) setActive(Math.max(0, options().findIndex((el) => el.getAttribute('aria-selected') === 'true')));
		},
		destroy() {
			hide(false);
			host.innerHTML = '';
			host.classList.remove('kp-dd', 'is-open', 'opens-up');
		},
	};
}

function escapeHtml(text) {
	return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
