export const chartCartesian: typeof form & {
    types: string[];
};
export type ChartKit = import("./chart-core.js").ChartKit;
export type ChartMark = import("./chart-core.js").ChartMark;
export type ChartEntry = import("./chart-core.js").ChartEntry;
/**
 * Chart form: lines, areas and bars, which share one scale and may stand in one chart.
 *
 * Bars stand in the middle of a band, side by side or stacked; a line with no bars runs from one edge of the plot
 * to the other. `stacked: 'percent'` makes every stack a whole, and `stacked: 'stream'` centers stacked areas on a
 * middle line, where their thickness is read and their height is not. A series with `low` and `high` carries what
 * its values may be: a band around a line, a whisker on a bar. `mark: 'lollipop'` draws a bar as a stem with a
 * dot at its end. A `partial` point is a period still running: its bars are hatched and the line into and out of
 * it is dashed, so a month half over is not read as a month that fell.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @typedef {import('./chart-core.js').ChartMark} ChartMark */
/** @typedef {import('./chart-core.js').ChartEntry} ChartEntry */
/** @param {ChartKit} kit */
declare function form({ type, config, layout, shown, format, legend, valueAxis, nameAxis, scale, curve, segments, runs, round, percent, clamp, real, width, numbers }: ChartKit): void;
export {};
