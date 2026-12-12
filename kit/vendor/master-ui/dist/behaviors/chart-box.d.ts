export const chartBox: typeof form & {
    types: string[];
    palette: "never";
};
export type ChartKit = import("./chart-core.js").ChartKit;
export type ChartMark = import("./chart-core.js").ChartMark;
/**
 * Chart form: a box plot. Each series is a group of readings drawn as five figures: a box from the first
 * quartile to the third with a line at the median, and whiskers to the lowest and the highest reading within one
 * and a half boxes of it. A reading further out is a dot of its own. The scale fits the readings and does not
 * start at zero. `words` names the five figures in the page's language.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @typedef {import('./chart-core.js').ChartMark} ChartMark */
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, valueAxis, nameAxis, scale, percent, clamp, real }: ChartKit): void;
export {};
