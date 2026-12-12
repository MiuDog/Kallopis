export const chartPie: typeof form & {
    types: string[];
    palette: "always";
};
export type ChartKit = import("./chart-core.js").ChartKit;
export type ChartMark = import("./chart-core.js").ChartMark;
/** @param {ChartKit} kit */
declare function form({ type, config, layout, shown, format, legend, sector, numbers, clamp, real }: ChartKit): void;
export {};
