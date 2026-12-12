/**
 * Take the forms a page draws. Returns every type that can be drawn now.
 * @param {...ChartForm} given
 */
export function chartForms(...given: ChartForm[]): string[];
/**
 * What a chart draws, as data.
 * @param {ChartConfig} [config]
 * @returns {ChartLayout}
 */
export function chartLayout(config?: ChartConfig): ChartLayout;
/**
 * A chart as markup: what stands inside the element with the class `chart`.
 * @param {ChartConfig | ChartLayout} chart A chart's series and options, or the layout made from them.
 */
export function chartMarkup(chart: ChartConfig | ChartLayout): string;
/**
 * @typedef {object} ChartOptions
 * @property {(hidden: string[]) => void} [draw] Takes over the writing: called with the names of the hidden series.
 * @property {boolean} [select] A point can be chosen with a press, Enter or Space, and the root says so with `chartselect`.
 * @property {number | null} [selected] The index of the point chosen to begin with, counted as `current` is.
 */
/**
 * @typedef {object} ChartSelectDetail What `chartselect` says: the point chosen, or null for both once it is let go.
 * @property {number | null} index Its index, counted as `current` is: a label's, a slice's or a dot's place in order.
 * @property {string | null} label Its name, as the readout's title says it.
 */
/**
 * Work a chart: its readout, its keys and its legend.
 * @param {HTMLElement} root The element with the class `chart`.
 * @param {ChartConfig & ChartOptions} [options] With `series`, the chart is written from them.
 */
export function chartCore(root: HTMLElement, options?: ChartConfig & ChartOptions): (() => void) & {
    value: string[];
    selected: number | null;
};
export type ChartOptions = {
    /**
     * Takes over the writing: called with the names of the hidden series.
     */
    draw?: ((hidden: string[]) => void) | undefined;
    /**
     * A point can be chosen with a press, Enter or Space, and the root says so with `chartselect`.
     */
    select?: boolean | undefined;
    /**
     * The index of the point chosen to begin with, counted as `current` is.
     */
    selected?: number | null | undefined;
};
/**
 * What `chartselect` says: the point chosen, or null for both once it is let go.
 */
export type ChartSelectDetail = {
    /**
     * Its index, counted as `current` is: a label's, a slice's or a dot's place in order.
     */
    index: number | null;
    /**
     * Its name, as the readout's title says it.
     */
    label: string | null;
};
export type ChartType = "line" | "area" | "bar" | "scatter" | "pie" | "donut" | "rings" | "radar" | "waterfall" | "range" | "dumbbell" | "slope" | "bump" | "marimekko" | "histogram" | "box" | "heatmap" | "funnel" | "waffle" | "treemap" | "sunburst";
export type ChartSeries = {
    /**
     * What the series is called, in the legend and beside its values.
     */
    name: string;
    /**
     * One value to a label: a line's, an area's, a bar's, a radar's, a slope's, a bump's, a marimekko's, a waterfall's steps or a heatmap's row. `null` leaves a gap. For a histogram or a box, the raw readings.
     */
    values?: (number | null)[] | undefined;
    /**
     * The lower end of what a value may be, one to a label: with `high`, a band around a line or a whisker on a bar.
     */
    low?: (number | null)[] | undefined;
    /**
     * The upper end.
     */
    high?: (number | null)[] | undefined;
    /**
     * A range chart's spans, one to a label: where each begins and ends.
     */
    ranges?: ([number, number] | null)[] | undefined;
    /**
     * The one value of a slice, a ring, a stage of a funnel, a share of a waffle or a tile of a treemap.
     */
    value?: number | undefined;
    /**
     * What a ring is full at. The chart's `max`, or 100, by default.
     */
    max?: number | undefined;
    /**
     * A scatter's points; with `size`, bubbles.
     */
    points?: {
        x: number;
        y: number;
        size?: number;
        label?: string;
    }[] | undefined;
    /**
     * A sunburst's parts of this part.
     */
    children?: {
        name: string;
        value: number;
    }[] | undefined;
    /**
     * A palette name for its category class, such as `blue` for `category-blue`.
     */
    category?: string | undefined;
    /**
     * Another mark for this series than the chart's, such as a line over bars.
     */
    type?: "area" | "line" | "bar" | undefined;
};
export type ChartConfig = {
    /**
     * `bar` by default.
     */
    type?: ChartType | undefined;
    /**
     * What the chart shows and in what unit: the plot's accessible name.
     */
    label?: string | undefined;
    /**
     * The names along the scale, around a radar or of a heatmap's columns.
     */
    labels?: string[] | undefined;
    series?: ChartSeries[] | undefined;
    /**
     * The names of the series left out, as the legend's unchecked boxes say.
     */
    hidden?: string[] | undefined;
    /**
     * Bars, or areas, stand on each other instead of side by side. `percent` makes every stack a whole; `stream` centers stacked areas on a middle line.
     */
    stacked?: boolean | "percent" | "stream" | undefined;
    /**
     * Bars, ranges, dumbbells and boxes run across, one row to a label.
     */
    horizontal?: boolean | undefined;
    /**
     * How a bar is drawn: `lollipop` is a stem with a dot at its end.
     */
    mark?: "bar" | "lollipop" | undefined;
    /**
     * How a line goes from point to point. `smooth` never overshoots a value.
     */
    curve?: "smooth" | "linear" | "step" | undefined;
    /**
     * Where the scale starts. 0, or the lowest value below it, by default; a scatter, a range and a box start near their lowest.
     */
    min?: number | undefined;
    /**
     * Where the scale ends. A round number above the highest value by default.
     */
    max?: number | undefined;
    /**
     * About how many steps the scale is marked in. 4 by default.
     */
    ticks?: number | undefined;
    /**
     * Whether the scale's figures are written. False leaves its hairlines alone, for a small chart whose bars are read against each other.
     */
    axis?: boolean | undefined;
    /**
     * How a value is written beside its name.
     */
    format?: ((value: number) => string) | undefined;
    /**
     * How a tick is written. Compact once the scale reaches 10,000 by default.
     */
    tickFormat?: ((value: number) => string) | undefined;
    /**
     * A scatter's scale across, as `min`.
     */
    xMin?: number | undefined;
    xMax?: number | undefined;
    xTicks?: number | undefined;
    xFormat?: ((value: number) => string) | undefined;
    /**
     * A line's points are always marked, not only the one under the pointer.
     */
    dots?: boolean | undefined;
    /**
     * Every bar's value is written at its end.
     */
    values?: boolean | undefined;
    /**
     * The index of the point that is the point of the chart: it is marked `aria-current`.
     */
    current?: number | undefined;
    /**
     * The index of a point whose period is still running, such as this month so far, counted as `current` is. In a line, an area or a bar chart its bars are hatched and the line into it and out of it is dashed, so it is not read as a fall, and its name says so.
     */
    partial?: number | undefined;
    /**
     * Whether a legend is written. With two series or more by default.
     */
    legend?: boolean | undefined;
    /**
     * Whether the legend's entries are checkboxes that show and hide a series. True by default.
     */
    toggle?: boolean | undefined;
    /**
     * The legend's accessible name. `Series` by default.
     */
    legendLabel?: string | undefined;
    /**
     * A donut's hole, as a share of its radius. .7 by default.
     */
    hole?: number | undefined;
    /**
     * What stands in a donut's hole or within rings.
     */
    center?: {
        value: string;
        label?: string;
    } | undefined;
    /**
     * A waterfall's closing bar: its name. Without one the chart ends on its last step.
     */
    total?: string | undefined;
    /**
     * About how many bins a histogram sorts its readings into. Chosen from their count by default.
     */
    bins?: number | undefined;
    /**
     * In a bump chart, the lowest value ranks first.
     */
    ascending?: boolean | undefined;
    /**
     * The words the chart writes, in the page's language: the names of a box plot's five figures, `Min`, `Q1`, `Median`, `Q3` and `Max` by default, and `partial`, what follows the name of a period still running, `so far` by default.
     */
    words?: {
        min?: string;
        q1?: string;
        median?: string;
        q3?: string;
        max?: string;
        partial?: string;
    } | undefined;
    /**
     * A BCP 47 tag for the numbers. `en-US` by default.
     */
    locale?: string | undefined;
};
/**
 * One mark of a point.
 */
export type ChartMark = {
    /**
     * A bar is a rectangle, a dot a circle and a line a straight stroke, all placed on the plot; the others are paths in the canvas.
     */
    kind: "bar" | "dot" | "line" | "path" | "slice" | "track" | "arc";
    /**
     * Its classes, as the contract names them.
     */
    classes: string;
    /**
     * Its category's palette name.
     */
    category?: string | undefined;
    /**
     * The series it belongs to, for the readout.
     */
    name?: string | undefined;
    /**
     * Its value as text, for the readout.
     */
    value?: string | undefined;
    /**
     * A bar's place, as percentages of the plot.
     */
    x?: string | undefined;
    y?: string | undefined;
    width?: string | undefined;
    height?: string | undefined;
    /**
     * A dot's center: percentages of the plot, or units of a radial canvas.
     */
    cx?: string | number | undefined;
    cy?: string | number | undefined;
    /**
     * A dot's radius: pixels on the plot, units in a radial canvas. The stylesheet's own takes its place where CSS sets one.
     */
    r?: number | undefined;
    /**
     * A line's ends, as percentages of the plot.
     */
    x1?: string | undefined;
    y1?: string | undefined;
    x2?: string | undefined;
    y2?: string | undefined;
    /**
     * A path.
     */
    d?: string | undefined;
    /**
     * A ring's width, in the canvas' units.
     */
    stroke?: number | undefined;
    /**
     * How much of its color the mark takes, in percent: it is passed on as `--chart-tone`.
     */
    tone?: number | undefined;
    /**
     * A bubble's radius in pixels: it is passed on as `--chart-dot`.
     */
    size?: number | undefined;
};
/**
 * What one step of the scale, one slice, one ring, one tile or one dot holds.
 */
export type ChartPoint = {
    index: number;
    /**
     * Its name: the readout's title.
     */
    label: string;
    /**
     * The sentence that says it: its accessible name.
     */
    text: string;
    current: boolean;
    /**
     * Where the readout stands, as a share of the plot (of its square, in a radial chart).
     */
    x: number;
    y: number;
    /**
     * How far the point's marks stand from its place, as a share of the plot: to either side of `x`, or above and below `y` for bars that run across.
     */
    reach: number;
    /**
     * What the pointer lands on, when it is more than the marks.
     */
    hit: {
        x: string;
        y: string;
        width: string;
        height: string;
    } | {
        cx: string;
        cy: string;
        r: number;
    } | {
        d: string;
    } | null;
    /**
     * The hairline through the point.
     */
    cursor: {
        x1: string;
        y1: string;
        x2: string;
        y2: string;
    } | null;
    marks: ChartMark[];
};
export type ChartLayout = {
    type: ChartType;
    label: string;
    /**
     * The plot's classes.
     */
    classes: string;
    /**
     * The points stand in the canvas, not on the plot.
     */
    radial: boolean;
    /**
     * The canvas' box.
     */
    viewBox: string;
    /**
     * The canvas stretches to the plot instead of keeping its shape.
     */
    stretch: boolean;
    /**
     * How many digits wide the labels beside the plot are.
     */
    gutter: number;
    /**
     * How many digits wide what is written after the plot is.
     */
    tail: number;
    /**
     * Whether labels stand under the plot.
     */
    foot: boolean;
    grid: {
        x1: string;
        y1: string;
        x2: string;
        y2: string;
        base: boolean;
    }[];
    ticks: {
        text: string;
        classes: string;
        x: string;
        y: string;
        at: [number, number] | null;
    }[];
    /**
     * What is drawn in the canvas and belongs to no point: a line, an area, a web.
     */
    paths: {
        kind: string;
        classes: string;
        d: string;
        category?: string;
        tone?: number;
    }[];
    points: ChartPoint[];
    /**
     * What is written on the plot: a bar's value, a line's name at its end, a tile's name.
     */
    values: {
        text: string;
        classes: string;
        x: string;
        y: string;
    }[];
    legend: {
        name: string;
        category?: string;
        mark: string;
        hidden: boolean;
        value?: string;
    }[];
    toggle: boolean;
    legendLabel: string;
    /**
     * What stands in the middle; with an empty value, the place alone.
     */
    center: {
        value: string;
        label?: string;
    } | null;
    hidden: string[];
};
/**
 * A series with its place among all of them and the category it was given.
 */
export type ChartEntry = ChartSeries & {
    index: number;
};
export type ChartScale = ReturnType<typeof scale>;
/**
 * What a form lays a chart out with.
 */
export type ChartKit = {
    type: ChartType;
    config: ChartConfig;
    /**
     * The layout to fill.
     */
    layout: ChartLayout;
    /**
     * Every series, hidden ones too.
     */
    all: ChartEntry[];
    /**
     * The series that are drawn.
     */
    shown: ChartEntry[];
    /**
     * How a value is written.
     */
    format: (value: number) => string;
    /**
     * How a scale's ticks are written: in full, or compact once the scale reaches 10,000.
     */
    tickFormat: (ticks: number[], own?: (value: number) => string) => (value: number) => string;
    /**
     * Writes the legend's entries, when the chart has one.
     */
    legend: (describe?: (series: ChartEntry, shown: boolean) => {
        mark?: string;
        value?: string;
    }) => void;
    /**
     * Writes a scale's hairlines and figures: up the plot, or across it.
     */
    valueAxis: (axis: ChartScale, options?: {
        across?: boolean;
        format?: (value: number) => string;
        lines?: boolean;
    }) => void;
    /**
     * Writes the names along the other side, thinned so that a dozen at most stand under the plot.
     */
    nameAxis: (labels: string[], middle: (index: number) => number, options?: {
        across?: boolean;
        edges?: boolean;
    }) => void;
    scale: typeof scale;
    curve: typeof curve;
    segments: typeof segments;
    runs: typeof runs;
    pen: typeof pen;
    sector: typeof sector;
    circle: typeof circle;
    round: typeof round;
    percent: typeof percent;
    clamp: typeof clamp;
    real: typeof real;
    width: typeof width;
    numbers: typeof numbers;
};
/**
 * A form: the function
 * that lays out the types it names. `palette` says when series with no category take one from the fixed order:
 * `several`, the default, when the chart has two or more; `always` for the parts of a whole; `never` for a form
 * whose marks are steps of one ink.
 */
export type ChartForm = ((kit: ChartKit) => void) & {
    types: string[];
    palette?: "always" | "several" | "never";
};
/**
 * A scale from a round number to a round number, with a tick at each round step between them. A scale of values
 * that are all whole numbers, counts of things, is not marked between whole numbers, and a scale of nothing but
 * zeros is marked at zero alone: a step above it would read as a value the data never had.
 * @param {number} low @param {number} high @param {number} count @param {number} [from] @param {number} [to]
 * @param {boolean} [counted] Every value is a whole number.
 */
declare function scale(low: number, high: number, count: number, from?: number, to?: number, counted?: boolean): {
    start: number;
    end: number;
    ticks: number[];
    at: (value: number) => number;
};
/** @param {number[][]} points Each an x and a y. @param {string} curve The commands that go on from the first point. */
declare function curve(points: number[][], curve: string): string;
/**
 * The commands from each point to the next, one string to a step. Each is computed with the whole run in view, so a
 * line drawn in parts, some of them dashed, meets itself as one curve.
 * @param {number[][]} points Each an x and a y. @param {string} curve @returns {string[]}
 */
declare function segments(points: number[][], curve: string): string[];
/** The runs of points between gaps. @template T @param {(T | null)[]} points @returns {T[][]} */
declare function runs<T>(points: (T | null)[]): T[][];
/** A path being written: lines and arcs, as an SVG `d`. */
declare function pen(): {
    to: (nextX: number, nextY: number) => void;
    /** An arc of a circle from one angle to another. @param {number} cx @param {number} cy @param {number} r @param {number} a0 @param {number} a1 @param {boolean} [back] */
    arc(cx: number, cy: number, r: number, a0: number, a1: number, back?: boolean): void;
    close: () => string;
    readonly d: string;
};
/**
 * A slice: the part of a ring between two angles, kept `gap` from the slice beside it along its whole edge and
 * turned at its corners. With no inner radius its edges meet at a point, the gap's width from the center.
 * @param {number} r0 @param {number} r1 @param {number} a0 @param {number} a1 @param {number} gap @param {number} corner
 */
declare function sector(r0: number, r1: number, a0: number, a1: number, gap: number, corner: number): string;
/** A whole circle, as two halves. @param {number} r */
declare function circle(r: number): string;
/** @param {number} number @param {number} [digits] */
declare function round(number: number, digits?: number): number;
/** A share of the plot as a percentage. @param {number} share */
declare function percent(share: number): string;
/** @param {number} number @param {number} low @param {number} high */
declare function clamp(number: number, low: number, high: number): number;
/** @param {unknown} value @returns {value is number} */
declare function real(value: unknown): value is number;
/** How wide a label is, in digits: a letter of a wide script counts as two and a point or a comma as half. @param {string} text */
declare function width(text: string): number;
/** @param {string | undefined} locale @param {Intl.NumberFormatOptions} options */
declare function numbers(locale: string | undefined, options: Intl.NumberFormatOptions): Intl.NumberFormat;
export {};
