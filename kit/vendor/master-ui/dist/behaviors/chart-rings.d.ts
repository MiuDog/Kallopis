export const chartRings: typeof form & {
    types: string[];
    palette: "always";
};
export type ChartKit = import("./chart-core.js").ChartKit;
export type ChartMark = import("./chart-core.js").ChartMark;
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, legend, pen, circle, round, clamp, real }: ChartKit): void;
export {};
