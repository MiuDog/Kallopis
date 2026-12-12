/**
 * What the listbox, combobox, command and menu behaviors share: which items the keys may land on, how the
 * active option of a listbox moves, how a list is filtered and how typed letters find an item, and how a player
 * and a transcript write a time. It is not a behavior and exports none; copy it beside the behaviors that import it.
 */
/**
 * Whether the keys may land on an item: it is not hidden, by itself or by what holds it, and not disabled.
 * @param {Element} item
 */
export function enabled(item: Element): boolean;
/** @param {Element} popover An element with the popover attribute. */
export function isOpen(popover: Element): boolean;
/**
 * The text an item is found by: what it says, on one line.
 * @param {Element} item
 */
export function label(item: Element): string;
/**
 * The value an option stands for: its `data-value`, or what it says without the description under it and the
 * hint at its end.
 * @param {Element} option
 */
export function valueOf(option: Element): string;
/**
 * Write a field's value so that whoever listens hears the `input` that follows. A framework may shadow
 * `value` on the element to notice its own writes, as React does, and then ignores an event for a value it
 * has already seen. The setter of the element's prototype goes under that shadow.
 * @param {HTMLInputElement | HTMLTextAreaElement} field
 * @param {string} value
 */
export function write(field: HTMLInputElement | HTMLTextAreaElement, value: string): void;
/**
 * Synchronize the extra state of a control after the browser has reset its form.
 * The reset event precedes the default action, and even the last listener may cancel it.
 * @param {HTMLFormElement | null | undefined} form
 * @param {AbortSignal} signal
 * @param {() => void} sync
 */
export function afterReset(form: HTMLFormElement | null | undefined, signal: AbortSignal, sync: () => void): void;
/**
 * Give the function a behavior returns its `value`: what is chosen now, and a way to choose from outside.
 * Setting it marks the pattern and dispatches nothing, as setting the `value` of a native control does.
 * @template V
 * @param {() => void} detach
 * @param {() => V} get
 * @param {(value: V) => void} set
 * @returns {(() => void) & { value: V }}
 */
export function valued<V>(detach: () => void, get: () => V, set: (value: V) => void): (() => void) & {
    value: V;
};
/**
 * The options of a listbox the keys may land on, in the order of the document.
 * @param {Element} list The element with `role="listbox"`.
 * @returns {HTMLElement[]}
 */
export function options(list: Element): HTMLElement[];
/**
 * The item a number of steps from another. Past an end it wraps to the other one, or stays at the end when
 * `wrap` is false. With nowhere to step from, a step forward gives the first item and a step back the last.
 * @template {Element} T
 * @param {T[]} items
 * @param {Element | null | undefined} from
 * @param {1 | -1} by
 * @returns {T | undefined}
 */
export function step<T extends Element>(items: T[], from: Element | null | undefined, by: 1 | -1, wrap?: boolean): T | undefined;
/**
 * Make one option the active one, the option the arrow keys are on: `aria-selected` on the option,
 * `aria-activedescendant` on the element that holds focus, and the option scrolled into view. An option
 * without an id is given one. With no option, the list has no active option.
 * @param {Element} owner The element that holds focus: the listbox itself, or the field that controls it.
 * @param {Element} list The element with `role="listbox"`.
 * @param {Element | null | undefined} option
 */
export function activate(owner: Element, list: Element, option: Element | null | undefined): void;
/**
 * Filter a listbox: set `hidden` on the options whose text does not hold the query, whatever its case. The
 * stylesheet then shows the empty state and hides a group with nothing left in it.
 * @param {Element} list The element with `role="listbox"`.
 * @param {string} query
 */
export function filter(list: Element, query: string): void;
/**
 * Typeahead. The function it returns takes a keydown: a letter, a digit or a sign, never a space or a key
 * held with Control, Command or Alt. It prevents the key's default and gives the item the typed letters
 * lead to, or nothing. Letters typed within half a second of each other are read together; one letter
 * pressed again and again walks through the items that start with it.
 * @returns {<T extends Element>(event: KeyboardEvent, items: T[], current?: Element | null) => T | undefined}
 */
export function typeahead(): <T extends Element>(event: KeyboardEvent, items: T[], current?: Element | null) => T | undefined;
/**
 * The chips a field holds, in the order of the document.
 * @param {Element} group The input group, or anything that holds the chips and the field.
 * @returns {HTMLElement[]}
 */
export function chipsOf(group: Element): HTMLElement[];
/**
 * What a chip stands for: its `data-value`, or what it says.
 * @param {Element} chip
 */
export function chipValue(chip: Element): string;
/**
 * A chip for a value, written with the contract's classes: the text, a hidden input that carries the value
 * into a form when there is a `name`, and a remove button out of the tab order, named with the value.
 * @param {Document} document
 * @param {{ value: string, text?: string, name?: string | null, form?: string | null, removeLabel: (text: string) => string }} chip
 */
export function writeChip(document: Document, { value, text, name, form, removeLabel }: {
    value: string;
    text?: string;
    name?: string | null;
    form?: string | null;
    removeLabel: (text: string) => string;
}): HTMLSpanElement;
/**
 * The name a new chip's hidden input takes: the name the chips already carry.
 * @param {Element} group
 */
export function chipName(group: Element): string | null;
/**
 * The keys between a field and the chips before it. The field is the one tab stop; a chip is reached with
 * Backspace or the arrow key that points at it, and its remove button takes focus. On a chip the arrows walk
 * the chips and back to the field, Backspace and Delete remove it, Escape and any letter return to the field.
 * Returns the listener to add, with the abort signal, to the element that holds the chips and the field.
 * @param {HTMLInputElement} field
 * @param {(chip: HTMLElement) => void} remove Removes a chip's value. Called only while the field is enabled.
 */
export function chipKeys(field: HTMLInputElement, remove: (chip: HTMLElement) => void): (event: KeyboardEvent) => void;
/**
 * A time as a clock: 0:05, 12:40, 1:02:09.
 * @param {number} seconds
 * @param {boolean} [hours] Whether to write the hours though there are none.
 */
export function clock(seconds: number, hours?: boolean): string;
/**
 * Open a controlled popover from its unique declarative invoker. A popover can
 * have several invokers or stand alone, so only use a source when it is clear.
 * @param {HTMLElement} popover
 */
export function showFromPopoverTrigger(popover: HTMLElement): void;
/**
 * Where a click on a link goes when it stays on the page: the element that a link to a fragment of the page's own
 * address names, or the document's root for a fragment that names none. A click that leaves the page, opens
 * another tab or window, downloads, or that something else has already taken answers null.
 * @param {MouseEvent} event
 * @returns {Element | null}
 */
export function inPage(event: MouseEvent): Element | null;
/**
 * Whether the reader's last act in a document was a press of a pointer rather than a key. Ask it once when a
 * behavior is attached, so the first answer already knows.
 * @param {Document} document
 */
export function pressed(document: Document): boolean;
