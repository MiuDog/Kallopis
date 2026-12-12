// React 包一層 Kallopis 下拉選單（shared/dropdown.js），外觀與網站外框一致。
import { useEffect, useRef } from 'react';
import { createDropdown } from '../../shared/dropdown.js';

export type DropdownGroup = { label?: string; options: { value: string; label: string }[] };
type Handle = { update: (next: Record<string, unknown>) => void; destroy: () => void };

export function Dropdown({ label, value, groups, onChange, className }: { label: string; value: string; groups: DropdownGroup[]; onChange: (value: string) => void; className?: string }) {
	const host = useRef<HTMLDivElement>(null);
	const handle = useRef<Handle | null>(null);
	useEffect(() => {
		handle.current = createDropdown(host.current!, { label, value, groups, onChange }) as Handle;
		return () => handle.current?.destroy();
		// 只建立一次，之後用 update 同步
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);
	useEffect(() => {
		handle.current?.update({ label, value, groups, onChange });
	}, [label, value, groups, onChange]);
	return <div ref={host} className={className} />;
}
