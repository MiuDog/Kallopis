export const chartFunnel: typeof form & {
    types: string[];
    palette: "never";
};
export type ChartKit = import("./chart-core.js").ChartKit;
/**
 * Chart form: a funnel. Each series is a stage of one flow, in order: as wide as its value against the widest
 * stage's, which is the first in a flow that only thins, and narrowing to the width of the stage after it, so
 * where the flow thins is where the shape steps in. Its name stands beside it, and its value and what is left of
 * the first stage after it.
 */
/** @typedef {import('./chart-core.js').ChartKit} ChartKit */
/** @param {ChartKit} kit */
declare function form({ config, layout, shown, format, nameAxis, round, percent, real, width, numbers }: ChartKit): void;
export {};
