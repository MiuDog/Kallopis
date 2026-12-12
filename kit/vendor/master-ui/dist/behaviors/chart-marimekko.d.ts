export const chartMarimekko: typeof form & {
    types: string[];
    palette: "always";
};
export type ChartKit = import("./chart-core.js").ChartKit;
export type ChartMark = import("./chart-core.js").ChartMark;
/**
 * Chart form: a marimekko. Each label is a column as wide as its share of the grand total, and each series is a
 * part of the column as tall as its share of it, so both how large a group is and what it is made of are read
 * from one drawing. The scale up the plot is shares of a column, from none to all of it.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @typedef {import('./chart-core.js').ChartMark} ChartMark */
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, legend, valueAxis, nameAxis, scale, percent, real, width, numbers }: ChartKit): void;
export {};
