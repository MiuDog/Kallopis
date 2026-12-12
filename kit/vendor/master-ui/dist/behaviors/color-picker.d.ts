/**
 * What a picker holding a value shows, for a renderer that writes the first markup itself, such as a server:
 * the value as the picker writes it, its format, the four numbers, the custom properties the root carries,
 * and the thumb's value and words. Returns undefined for text that is not a color.
 * @param {string} value A color in hex, rgb() or oklch().
 * @param {ColorPickerOptions & { opaque?: boolean }} [options] `opaque`: the picker has no opacity slider.
 */
export function colorPickerState(value: string, { valueText, opaque }?: ColorPickerOptions & {
    opaque?: boolean;
}): {
    value: string;
    format: ColorFormat;
    lightness: number;
    chroma: number;
    hue: number;
    alpha: number;
    properties: Record<string, string>;
    valueNow: number;
    valueText: string;
} | undefined;
/**
 * A color written again in a format, as the picker writes it: hex and rgb() fitted to sRGB, with the opacity.
 * Another pattern that holds colors, such as a gradient's stops, keeps them in this one form. Returns undefined
 * for text that is not a color.
 * @param {string} value A color in hex, rgb() or oklch().
 * @param {ColorFormat} format
 */
export function colorPickerFormat(value: string, format: ColorFormat): string | undefined;
/**
 * @param {HTMLElement} root The element with the `color-picker` class.
 * @param {ColorPickerOptions} [options]
 * @returns {(() => void) & { value: string }} Removes the listeners; the color it wrote on the root and the
 *   controls stays. Its `value` is the color as text, in the format chosen.
 */
export function colorPicker(root: HTMLElement, { valueText }?: ColorPickerOptions): (() => void) & {
    value: string;
};
export type ColorFormat = "hex" | "rgb" | "oklch";
export type Oklch = {
    l: number;
    c: number;
    h: number;
    a: number;
};
export type ColorPickerOptions = {
    /**
     * What the thumb says it holds, from
     * the lightness in percent and the chroma. `Lightness 62%, chroma 0.19` by default.
     */
    valueText?: ((lightness: number, chroma: number) => string) | undefined;
};
