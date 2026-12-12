export const chartRange: typeof form & {
    types: string[];
};
export type ChartKit = import("./chart-core.js").ChartKit;
export type ChartMark = import("./chart-core.js").ChartMark;
/**
 * Chart form: ranges and dumbbells.
 *
 * A `range` chart draws each of a series' `ranges` as a bar from where it begins to where it ends: the lowest and
 * the highest temperature of a day, the first and the last quartile of a pay band. A `dumbbell` chart reads the
 * `values` of two or more series at each label and joins them with a stem, so the gap between them is the mark.
 * Neither starts at zero: the scale fits the spans. With `horizontal`, the labels run down and the scale across.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @typedef {import('./chart-core.js').ChartMark} ChartMark */
/** @param {ChartKit} kit */
declare function form({ type, config, layout, shown, format, legend, valueAxis, nameAxis, scale, percent, clamp, real }: ChartKit): void;
export {};
