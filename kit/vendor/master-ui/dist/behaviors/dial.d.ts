/**
 * @param {HTMLElement} root The element with the `dial` class and `role="slider"`.
 * @param {{ step?: number, page?: number, text?: (value: number) => string, wheel?: boolean }} [options]
 *   `step`: how far an arrow key turns the value, and what a drag rounds it to. 1 by default.
 *   `page`: how far PageUp and PageDown turn it. A tenth of the range by default, on a step.
 *   `text`: the words for a value, written in `dial-value` and in `aria-valuetext`.
 *   `wheel`: let a wheel turn the dial while Alt (Option) is held. False by default, so scrolling the page
 *   over a dial never turns it.
 * @returns {(() => void) & { value: number }} Removes the listeners. Its `value` is the number.
 */
export function dial(root: HTMLElement, { step, page, text, wheel }?: {
    step?: number;
    page?: number;
    text?: (value: number) => string;
    wheel?: boolean;
}): (() => void) & {
    value: number;
};
