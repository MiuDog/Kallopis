/**
 * @param {HTMLElement} root The element with the `gantt` class.
 * @param {{ step?: number, format?: (start: number, end: number) => string, text?: boolean, messages?: GanttMessages }} [options]
 *   `step`: how far a key moves a bar, and what the pointer snaps to, in the scale's unit; 1 by default.
 *   `format`: what a bar says for a range, as its text and its `aria-valuetext`. `text`: false leaves each
 *   bar's text to a renderer. `messages`: what the status region says.
 * @returns {(() => void) & { value: GanttValue }} Removes everything the behavior added. Its `value` is
 *   each bar's range, keyed by its id.
 */
export function gantt(root: HTMLElement, { step, format, text, messages }?: {
    step?: number;
    format?: (start: number, end: number) => string;
    text?: boolean;
    messages?: GanttMessages;
}): (() => void) & {
    value: GanttValue;
};
export type GanttRange = [start: number, end: number];
/**
 * Each bar's range, keyed by its row's id.
 */
export type GanttValue = Record<string, GanttRange>;
/**
 * What the status region says, given the bar's name and what `format` says
 *   of the range it is at.
 */
export type GanttMessages = {
    /**
     * A change the page refused.
     */
    refused?: ((name: string, text: string) => string) | undefined;
    /**
     * A drag put back with Escape.
     */
    cancelled?: ((name: string, text: string) => string) | undefined;
};
/**
 * What `beforechange` carries in its `detail`.
 */
export type GanttChange = {
    /**
     * The bar's id: its row's `data-value`, or its label's text.
     */
    id: string;
    /**
     * The range it would take.
     */
    range: GanttRange;
    /**
     * The range it has.
     */
    previous: GanttRange;
};
