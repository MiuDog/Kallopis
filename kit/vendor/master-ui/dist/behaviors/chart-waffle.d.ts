export const chartWaffle: typeof form & {
    types: string[];
    palette: "always";
};
export type ChartKit = import("./chart-core.js").ChartKit;
export type ChartMark = import("./chart-core.js").ChartMark;
/**
 * Chart form: a waffle. A square of a hundred cells, each one percent of the whole, filled row by row from the
 * foot with each series' share. A share is read by counting, which a reader does more truly than they judge the
 * angle of a slice; shares are rounded so that they fill the hundred exactly.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @typedef {import('./chart-core.js').ChartMark} ChartMark */
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, legend, percent, real, numbers }: ChartKit): void;
export {};
