export const chartScatter: typeof form & {
    types: string[];
};
export type ChartKit = import("./chart-core.js").ChartKit;
/**
 * Chart form: a scatter. Each point of a series is a dot placed by its `x` and its `y`, on two scales that fit
 * the dots between round numbers. A point with a `size` is a bubble: its area, not its radius, is its size, and
 * the pointer lands on the room around a dot, not only on the dot.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, tickFormat, legend, valueAxis, scale, round, percent, clamp, real }: ChartKit): void;
export {};
