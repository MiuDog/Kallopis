/**
 * @typedef {object} StepperOptions
 * @property {Intl.NumberFormatOptions | ((value: number) => string)} [format] How the figure is written while
 *   the field is not focused: options for `Intl.NumberFormat`, or a function of the number. A stepper with a
 *   `stepper-display` and no `format` groups the digits as the locale does.
 * @property {string | string[]} [locale] The locale `Intl.NumberFormat` writes in. The page's by default.
 * @property {number} [pixels] How far a scrub moves for one step, in pixels. 4 by default.
 */
/**
 * @param {HTMLElement} root The element with the `stepper` class.
 * @param {StepperOptions} [options]
 * @returns {(() => void) & { value: number | null }} Removes the listeners and gives the buttons back the
 *   `disabled` they had, and the display and the field the words they had. Its `value` is the field's number.
 */
export function stepper(root: HTMLElement, { format, locale, pixels }?: StepperOptions): (() => void) & {
    value: number | null;
};
export type StepperOptions = {
    /**
     * How the figure is written while
     * the field is not focused: options for `Intl.NumberFormat`, or a function of the number. A stepper with a
     * `stepper-display` and no `format` groups the digits as the locale does.
     */
    format?: Intl.NumberFormatOptions | ((value: number) => string) | undefined;
    /**
     * The locale `Intl.NumberFormat` writes in. The page's by default.
     */
    locale?: string | string[] | undefined;
    /**
     * How far a scrub moves for one step, in pixels. 4 by default.
     */
    pixels?: number | undefined;
};
