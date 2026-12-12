export const chartSlope: typeof form & {
    types: string[];
};
export type ChartKit = import("./chart-core.js").ChartKit;
export type ChartMark = import("./chart-core.js").ChartMark;
/**
 * Chart form: a slope. Each series is a straight line from its value at one label to its value at the next, so
 * what rose, what fell and what crossed is read from the slopes alone. There is no scale to read: each line's
 * value is written at its first end and its name and value at its last, nudged apart where they would meet.
 * A series is one point of the chart: under the pointer the others step back.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @typedef {import('./chart-core.js').ChartMark} ChartMark */
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, nameAxis, scale, round, percent, clamp, real, width }: ChartKit): void;
export {};
