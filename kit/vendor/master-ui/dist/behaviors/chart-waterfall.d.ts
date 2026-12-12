export const chartWaterfall: typeof form & {
    types: string[];
    palette: "never";
};
export type ChartKit = import("./chart-core.js").ChartKit;
export type ChartMark = import("./chart-core.js").ChartMark;
/**
 * Chart form: a waterfall. The first value is where the count begins and each one after it is a step up or down
 * from where the last left off, so the bars walk from the opening figure to the closing one. A step up and a step
 * down are told apart by a status ink and by the sign written with their value; `total` names a closing bar that
 * stands on the baseline at the sum.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @typedef {import('./chart-core.js').ChartMark} ChartMark */
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, valueAxis, nameAxis, scale, round, percent, clamp, real }: ChartKit): void;
export {};
