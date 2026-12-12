export const chartTreemap: typeof form & {
    types: string[];
    palette: "never";
};
export type ChartKit = import("./chart-core.js").ChartKit;
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, percent, real, width, numbers }: ChartKit): void;
export {};
