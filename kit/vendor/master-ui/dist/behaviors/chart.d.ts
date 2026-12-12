/** @typedef {import('./chart-core.js').ChartType} ChartType */
/** @typedef {import('./chart-core.js').ChartSeries} ChartSeries */
/** @typedef {import('./chart-core.js').ChartConfig} ChartConfig */
/** @typedef {import('./chart-core.js').ChartMark} ChartMark */
/** @typedef {import('./chart-core.js').ChartPoint} ChartPoint */
/** @typedef {import('./chart-core.js').ChartLayout} ChartLayout */
/** @typedef {import('./chart-core.js').ChartOptions} ChartOptions */
/** @typedef {import('./chart-core.js').ChartSelectDetail} ChartSelectDetail */
/** Work a chart, with every form. The same function as `chartCore`. */
export const chart: typeof chartCore;
export type ChartType = import("./chart-core.js").ChartType;
export type ChartSeries = import("./chart-core.js").ChartSeries;
export type ChartConfig = import("./chart-core.js").ChartConfig;
export type ChartMark = import("./chart-core.js").ChartMark;
export type ChartPoint = import("./chart-core.js").ChartPoint;
export type ChartLayout = import("./chart-core.js").ChartLayout;
export type ChartOptions = import("./chart-core.js").ChartOptions;
export type ChartSelectDetail = import("./chart-core.js").ChartSelectDetail;
import { chartCore } from './chart-core.js';
import { chartForms } from './chart-core.js';
import { chartLayout } from './chart-core.js';
import { chartMarkup } from './chart-core.js';
export { chartForms, chartLayout, chartMarkup };
