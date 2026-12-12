/**
 * A value as the gradient holds it: a known type, numbers in their ranges and at least two stops with ids.
 * @param {Partial<GradientValue> | null | undefined} value
 * @returns {GradientValue}
 */
export function gradientValue(value: Partial<GradientValue> | null | undefined): GradientValue;
/**
 * The gradient as CSS: `css` interpolated in OKLab, and `fallback` for a browser that cannot be told how to
 * interpolate. The preview paints the one it can and the copied text holds both, the fallback first.
 * @param {Partial<GradientValue>} given
 */
export function gradientCss(given: Partial<GradientValue>): {
    css: string;
    fallback: string;
    text: string;
};
/**
 * @param {HTMLElement} root The element with the `gradient` class.
 * @param {GradientOptions} [options]
 * @returns {(() => void) & { value: GradientValue }} Removes everything the behavior added. Its `value` is the gradient.
 */
export function gradient(root: HTMLElement, options?: GradientOptions): (() => void) & {
    value: GradientValue;
};
export function gradientStops(stops: GradientStop[]): GradientStop[];
export type GradientStop = {
    id: string;
    offset: number;
    color: string;
};
export type GradientValue = {
    type: "linear" | "radial" | "conic";
    angle: number;
    center: [number, number];
    stops: GradientStop[];
};
export type GradientOptions = {
    /**
     * The gradient to show first.
     */
    value?: Partial<GradientValue> | undefined;
    /**
     * A handle's accessible name.
     * `Stop 2 of 3` by default.
     */
    stopLabel?: ((stop: GradientStop, index: number, count: number) => string) | undefined;
    /**
     * A handle's value in words. `40%, #ff6a00` by default.
     */
    stopText?: ((stop: GradientStop) => string) | undefined;
    /**
     * Takes over writing the handles, for a renderer that writes them.
     */
    draw?: ((value: GradientValue) => void) | undefined;
};
