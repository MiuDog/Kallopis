/**
 * Fit a crop to a picture: inside it, no smaller than the least size and, on a panned cropper, at the box's
 * proportions and within the zoom. Without a crop, the whole picture, or the largest crop of the ratio in
 * its middle. A renderer uses it to draw the first crop on a server, as the behavior will hold it.
 * @param {{ width: number, height: number }} picture The picture's own size, in pixels.
 * @param {Partial<Crop> | null} [crop] The crop asked for.
 * @param {CropperFitOptions} [options]
 * @returns {Crop}
 */
export function cropperFit(picture: {
    width: number;
    height: number;
}, crop?: Partial<Crop> | null, { ratio, pan, min, zoom, fit }?: CropperFitOptions): Crop;
/**
 * @param {HTMLElement} root The element with the `cropper` class.
 * @param {{ ratio?: number | null, step?: number, min?: number, maxZoom?: number, describe?: (crop: Crop) => string }} [options]
 *   `ratio`: width over height the box keeps; the root's own `--cropper-ratio` when left out, free with 0 or
 *   null. `step`: how far an arrow moves the crop, in the picture's pixels; a hundredth of its longer side by
 *   default. `min`: the least width and height, in the picture's pixels. `maxZoom`: how far a panned
 *   cropper zooms without a range input, 4 by default. `describe`: what the status says of a crop.
 * @returns {(() => void) & { value: Crop | null }} Removes the listeners; the crop it wrote on the root stays.
 *   Its `value` is the crop in the picture's pixels, with `zoom` on a panned cropper.
 */
export function cropper(root: HTMLElement, { ratio, step, min, maxZoom, describe }?: {
    ratio?: number | null;
    step?: number;
    min?: number;
    maxZoom?: number;
    describe?: (crop: Crop) => string;
}): (() => void) & {
    value: Crop | null;
};
/**
 * A crop: a rectangle in the picture's own pixels, from its top left corner. A panned crop also has its
 * zoom: 1 where the crop is as large as the picture allows at the box's proportions.
 */
export type Crop = {
    x: number;
    y: number;
    width: number;
    height: number;
    zoom?: number;
};
/**
 * How a crop is fitted to a picture.
 */
export type CropperFitOptions = {
    /**
     * Width over height the crop keeps. Free when left out; 1 on a panned cropper.
     */
    ratio?: number | null | undefined;
    /**
     * The box stays and the picture moves under it.
     */
    pan?: boolean | undefined;
    /**
     * The least width and height, in the picture's pixels. A tenth of its shorter side by default.
     */
    min?: number | undefined;
    /**
     * The least and the greatest zoom of a panned crop. 1 to 4 by default.
     */
    zoom?: [number, number] | undefined;
    /**
     * Give the crop the ratio about its middle, keeping its area, when it does not have it.
     */
    fit?: boolean | undefined;
};
