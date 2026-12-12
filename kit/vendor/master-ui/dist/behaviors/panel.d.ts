/**
 * @param {HTMLElement} root The element with the `panel` class and `popover="manual"`.
 * @param {{ step?: number }} [options] `step`: how far an arrow key moves or resizes the panel, in pixels.
 *   16 by default; with Shift, four steps.
 * @returns {(() => void) & { value: PanelValue }} Removes everything the behavior added. Its `value` is where
 *   the panel is, how large and whether it is folded.
 */
export function panel(root: HTMLElement, { step }?: {
    step?: number;
}): (() => void) & {
    value: PanelValue;
};
/**
 * Where a panel is, how large and whether it is folded.
 */
export type PanelValue = {
    /**
     * Pixels from the viewport's left edge, or `null` for the stylesheet's place.
     */
    x: number | null;
    /**
     * Pixels from the viewport's top edge.
     */
    y: number | null;
    /**
     * Pixels, or `null` for the stylesheet's width.
     */
    width: number | null;
    /**
     * Pixels, or `null` for as tall as what it holds.
     */
    height: number | null;
    /**
     * Folded to its header.
     */
    minimized: boolean;
};
