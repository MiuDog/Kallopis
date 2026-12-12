export const chartRadar: typeof form & {
    types: string[];
};
export type ChartKit = import("./chart-core.js").ChartKit;
export type ChartMark = import("./chart-core.js").ChartMark;
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, tickFormat, legend, scale, runs, pen, round, clamp, real }: ChartKit): void;
export {};
