export const chartHeatmap: typeof form & {
    types: string[];
    palette: "never";
};
export type ChartKit = import("./chart-core.js").ChartKit;
/**
 * Chart form: a heatmap. Each series is a row and each label a column, and the cell where they meet is as dark
 * as its value between the lowest and the highest: the hours of a week, the months of several years. Tone is the
 * only channel, so a heatmap shows where the high and the low values lie, not what they are; each cell says its
 * value in words and in the readout.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, nameAxis, percent, clamp, real }: ChartKit): void;
export {};
