export const chartSunburst: typeof form & {
    types: string[];
    palette: "always";
};
export type ChartKit = import("./chart-core.js").ChartKit;
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, legend, sector, numbers, real }: ChartKit): void;
export {};
