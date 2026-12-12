/**
 * @param {HTMLElement} root The element with the `kanban` class.
 * @param {{ messages?: KanbanMessages, arrange?: (next: KanbanValue, move?: KanbanMove) => unknown, allow?: (move: KanbanMove) => boolean }} [options]
 *   `messages`: what the status region says. `arrange`: takes over arranging the items, and is told the move
 *   that asked for it, or none when the whole arrangement was set through `value`. `allow`: asked about a move before its place is marked and before it is made; a move it
 *   refuses marks no place and leaves the item where it was, so a column an item may not enter never offers one.
 * @returns {(() => void) & { value: KanbanValue, move: (item: string, column: string, index: number) => boolean | Promise<boolean> }}
 *   Removes everything the behavior added. Its `value` is the arrangement; `move` commits one move and says,
 *   at once or when `arrange` is done, whether the arrangement changed.
 */
export function kanban(root: HTMLElement, { messages, arrange, allow }?: {
    messages?: KanbanMessages;
    arrange?: (next: KanbanValue, move?: KanbanMove) => unknown;
    allow?: (move: KanbanMove) => boolean;
}): (() => void) & {
    value: KanbanValue;
    move: (item: string, column: string, index: number) => boolean | Promise<boolean>;
};
/**
 * The arrangement: each column's value and the
 *   values of its items, in order.
 */
export type KanbanValue = {
    value: string;
    items: string[];
}[];
/**
 * What the status region says, given the item's name, the column's name, the
 *   place in it from 1 and the number of items the column holds with the item in that place.
 */
export type KanbanMessages = {
    grab?: ((name: string, column: string, position: number, count: number) => string) | undefined;
    /**
     * A place is chosen.
     */
    move?: ((name: string, column: string, position: number, count: number) => string) | undefined;
    drop?: ((name: string, column: string, position: number, count: number) => string) | undefined;
    cancel?: ((name: string, column: string, position: number, count: number) => string) | undefined;
};
/**
 * One move: the value of the item,
 *   of the column it leaves and of the one it would go to, and its place among that column's other items.
 */
export type KanbanMove = {
    item: string;
    from: string;
    to: string;
    index: number;
};
/**
 * A column and a place among its items other than the
 *   one that is moved.
 */
export type Place = {
    column: HTMLElement;
    index: number;
};
