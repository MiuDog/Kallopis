export const chartBump: typeof form & {
    types: string[];
    palette: "always";
};
export type ChartKit = import("./chart-core.js").ChartKit;
export type ChartMark = import("./chart-core.js").ChartMark;
/**
 * Chart form: a bump. At each label the series are ranked by their values, the highest first unless `ascending`,
 * and each series is a line through its ranks, so who led, who overtook whom and when is read at a glance. The
 * ranks are written beside the plot and each series' name at its last rank. A series is one point of the chart.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @typedef {import('./chart-core.js').ChartMark} ChartMark */
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, nameAxis, round, percent, real, width }: ChartKit): void;
export {};
