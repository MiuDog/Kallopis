/**
 * @typedef {object} TourOptions
 * @property {(step: HTMLElement, index: number) => Element | null | undefined} [target] Finds a step's
 *   target. By default its `data-target` selector, or the element right before it.
 * @property {number} [wait] How long a step waits for its target to appear before the tour passes it over,
 *   in milliseconds. 3000 by default.
 */
/**
 * @param {HTMLElement} root The element with the `coachmark-tour` class.
 * @param {TourOptions} [options]
 * @returns {(() => void) & { value: number | null }} Closes an open step and removes everything the behavior
 *   added. Its `value` is the index of the open step, or null.
 */
export function tour(root: HTMLElement, { target, wait }?: TourOptions): (() => void) & {
    value: number | null;
};
export type TourOptions = {
    /**
     * Finds a step's
     * target. By default its `data-target` selector, or the element right before it.
     */
    target?: ((step: HTMLElement, index: number) => Element | null | undefined) | undefined;
    /**
     * How long a step waits for its target to appear before the tour passes it over,
     * in milliseconds. 3000 by default.
     */
    wait?: number | undefined;
};
