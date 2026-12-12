/**
 * @param {HTMLElement} root The element with the `sortable` class.
 * @param {{ messages?: SortableMessages, move?: (from: number, to: number) => unknown }} [options]
 *   `messages`: what the status region says. `move`: takes over moving the items.
 * @returns {(() => void) & { value: string[] }} Removes everything the behavior added. Its `value` is the
 *   order of the items.
 */
export function sortable(root: HTMLElement, { messages, move }?: {
    messages?: SortableMessages;
    move?: (from: number, to: number) => unknown;
}): (() => void) & {
    value: string[];
};
/**
 * What the status region says, given the item's name, its place from 1
 *   and the number of items.
 */
export type SortableMessages = {
    grab?: ((name: string, position: number, count: number) => string) | undefined;
    /**
     * Picked up by a press without a drag.
     */
    point?: ((name: string, position: number, count: number) => string) | undefined;
    move?: ((name: string, position: number, count: number) => string) | undefined;
    drop?: ((name: string, position: number, count: number) => string) | undefined;
    cancel?: ((name: string, position: number, count: number) => string) | undefined;
};
