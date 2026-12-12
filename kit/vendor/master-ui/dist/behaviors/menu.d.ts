/**
 * @param {HTMLElement} root The element with the `menu` class and the popover attribute.
 * @returns {() => void} Removes everything the behavior added.
 */
export function menu(root: HTMLElement): () => void;
/**
 * A context menu. On `contextmenu`, which a right click and a long press send, and on a finger held still for
 * half a second, which iOS sends nothing for, the browser's own menu is
 * prevented, the pointer's place is passed to the stylesheet in `--menu-x` and `--menu-y`, and the menu is
 * shown. The ContextMenu key and Shift+F10 open it at the middle of the target, which must be focusable to
 * hear them. Attach `menu(menu)` as well for the keys inside it.
 *
 * A target that holds many items, a list or a table with one menu for its rows, names them in `on`: the menu
 * opens only for a press, a click or a key on one of them, and anywhere else in the target the browser keeps its
 * own menu. A finger's long press, which no browser on iOS reports, is sent on to the item as a `contextmenu`
 * with the place it was pressed, so the page learns which item the menu is for from the same event, whatever
 * pointer opened it.
 * @param {HTMLElement} target What the menu belongs to.
 * @param {HTMLElement} menu The element with the classes `menu menu-context` and the popover attribute.
 * @param {{ on?: string }} [options] `on`: a selector for the items of the target the menu opens for.
 * @returns {() => void} Removes everything the behavior added.
 */
export function contextMenu(target: HTMLElement, menu: HTMLElement, { on }?: {
    on?: string;
}): () => void;
