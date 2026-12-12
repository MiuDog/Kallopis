/**
 * @typedef {object} PlayerOptions
 * @property {number} [step] Seconds the arrow keys seek by: 5.
 * @property {number} [jump] Seconds J and L seek by: 10.
 * @property {number} [volumeStep] How much ArrowUp and ArrowDown change the volume: 0.1.
 * @property {number} [idle] Milliseconds the pointer is still over a playing video before its controls fade: 2500.
 * @property {(time: number, duration: number) => string} [valueText] The seek track's `aria-valuetext`, in the
 *   page's language. In English by default: "1 minute 5 seconds of 3 minutes".
 * @property {(rate: number) => string} [rateText] What the speed button says for a rate: "1.5×" by default.
 */
/**
 * @param {HTMLElement} root The element with the `player` class.
 * @param {PlayerOptions} [options]
 * @returns {(() => void) & { value: number }} Removes everything the behavior added and gives the media its
 *   controls back. Its `value` is the current time in seconds.
 */
export function player(root: HTMLElement, options?: PlayerOptions): (() => void) & {
    value: number;
};
export { clock };
export type PlayerOptions = {
    /**
     * Seconds the arrow keys seek by: 5.
     */
    step?: number | undefined;
    /**
     * Seconds J and L seek by: 10.
     */
    jump?: number | undefined;
    /**
     * How much ArrowUp and ArrowDown change the volume: 0.1.
     */
    volumeStep?: number | undefined;
    /**
     * Milliseconds the pointer is still over a playing video before its controls fade: 2500.
     */
    idle?: number | undefined;
    /**
     * The seek track's `aria-valuetext`, in the
     * page's language. In English by default: "1 minute 5 seconds of 3 minutes".
     */
    valueText?: ((time: number, duration: number) => string) | undefined;
    /**
     * What the speed button says for a rate: "1.5×" by default.
     */
    rateText?: ((rate: number) => string) | undefined;
};
import { clock } from './internal.js';
