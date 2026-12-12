// React 包裝：使用與首頁共用的 Kallopis 下拉選單（shared/dropdown.js），避免兩套實作分岔。
import { useEffect, useRef } from 'react';
import { createDropdown } from '../../shared/dropdown.js';

export type DropdownGroup = { label?: string; options: { value: string; label: string }[] };
type Props = { label: string; value: string; groups: DropdownGroup[]; onChange: (value: string) => void; className?: string };

export function Dropdown({ label, value, groups, onChange, className = '' }: Props) {
	const host = useRef<HTMLDivElement>(null);
	const api = useRef<ReturnType<typeof createDropdown> | null>(null);
	useEffect(() => {
		api.current = createDropdown(host.current!, { label, value, groups, onChange });
		return () => {
			api.current?.destroy();
			api.current = null;
		};
		// 只在掛載時建立；之後的變更由下面的 update 同步
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);
	useEffect(() => {
		api.current?.update({ label, value, groups, onChange });
	}, [label, value, groups, onChange]);
	return <div ref={host} className={className} />;
}
