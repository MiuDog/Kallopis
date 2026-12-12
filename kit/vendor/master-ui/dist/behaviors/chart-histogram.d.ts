export const chartHistogram: typeof form & {
    types: string[];
    palette: "never";
};
export type ChartKit = import("./chart-core.js").ChartKit;
/**
 * Chart form: a histogram. The readings of the first series are sorted into bins between round numbers, and
 * each bin is a bar as tall as the count of readings in it, so the shape of the readings is read: where most
 * lie, how far they spread, whether they lean. Bins touch, since the scale under them runs on without a break.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, tickFormat, valueAxis, scale, percent, clamp, real }: ChartKit): void;
export {};
