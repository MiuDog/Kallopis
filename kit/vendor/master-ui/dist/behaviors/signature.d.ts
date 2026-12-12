/**
 * The outline of one stroke, as the `d` of a path to fill. A point is a dot; a line of points is a band as wide
 * as the pressure at each point, through curves that pass the midpoints between them, with round ends.
 * @param {SignatureStroke} stroke
 * @param {number} [weight] Its width at an even pressure, in the units of the viewBox.
 * @returns {string}
 */
export function signaturePath(stroke: SignatureStroke, weight?: number): string;
/**
 * The drawing as an SVG document an image, a PDF or a server can take: one path a stroke, filled in the color
 * of the text around it, or black where there is none. An empty string when there is no stroke.
 * @param {SignatureStroke[]} strokes
 * @param {{ viewBox?: string, weight?: number }} [options] The drawing's viewBox, and the weight of a stroke.
 * @returns {string}
 */
export function signatureSvg(strokes: SignatureStroke[], { viewBox, weight }?: {
    viewBox?: string;
    weight?: number;
}): string;
/**
 * @param {HTMLElement} root The element with the `signature` class, a `<fieldset>`.
 * @param {{ drawn?: string, cleared?: string, undone?: string }} [options] What `signature-status` says: when the
 *   first stroke is drawn, when the pad is emptied, and when Undo takes a stroke back.
 * @returns {(() => void) & { value: SignatureStroke[], readonly svg: string }} Removes everything the behavior
 *   added. Its `value` is the strokes, and its `svg` the drawing as an SVG document.
 */
export function signature(root: HTMLElement, { drawn, cleared, undone }?: {
    drawn?: string;
    cleared?: string;
    undone?: string;
}): (() => void) & {
    value: SignatureStroke[];
    readonly svg: string;
};
/** The weight of a stroke when the stylesheet gives none: --signature-weight. */
export const signatureWeight: 2.5;
/**
 * A stroke: the points it passed through, in the units of the viewBox, with the pressure at each, from 0 to 1.
 */
export type SignatureStroke = [x: number, y: number, pressure: number][];
