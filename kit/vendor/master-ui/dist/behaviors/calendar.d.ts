/**
 * A month as data: its name, the names of the weekdays and its weeks, each day with its date, its number and
 * its full name. The calendar behavior writes its grid from this; a renderer that writes the grid itself,
 * with the `draw` option, reads the same.
 * @param {string} [of] The month as `YYYY-MM`, or any day of it as `YYYY-MM-DD`. The month of the first day of
 *   `value`, or this month, by default.
 * @param {{ weekStart?: number, locale?: string, value?: string | (string | null)[] | null, range?: boolean, multiple?: boolean, offset?: number }} [options]
 *   `weekStart`: the day in the first column, 0 for Sunday to 6 for Saturday; the locale's own by default.
 *   `locale`: a BCP 47 tag for the names. `value`, `range` and `multiple`: what is chosen, as the behavior
 *   takes them, to have its days marked in the data. The behavior marks the days itself once it attaches.
 *   `offset`: months to go on from `of`, 1 for the month after it, for the next grids of several months.
 * @returns {CalendarMonth}
 */
export function calendarMonth(of?: string, options?: {
    weekStart?: number;
    locale?: string;
    value?: string | (string | null)[] | null;
    range?: boolean;
    multiple?: boolean;
    offset?: number;
}): CalendarMonth;
/**
 * The months of a year, or the years of a decade, as data: what a calendar's grid shows when its title jumps.
 * The behavior writes its grid from this; a renderer that writes the grid itself, with the `draw` option,
 * reads the same.
 * @param {string} [of] A month as `YYYY-MM`, a day as `YYYY-MM-DD` or a year as `YYYY`. This month by default.
 * @param {{ view?: 'months' | 'years', locale?: string }} [options] `view`: `months`, the default, for the
 *   twelve months of the year, or `years` for the decade, with the year before and the year after it.
 *   `locale`: a BCP 47 tag for the names.
 * @returns {CalendarPeriods}
 */
export function calendarPeriods(of?: string, options?: {
    view?: "months" | "years";
    locale?: string;
}): CalendarPeriods;
/**
 * @param {HTMLElement} root The element with the `calendar` class.
 * @param {CalendarOptions} [options]
 * @returns {(() => void) & { value: CalendarValue }} Removes the listeners; the month it drew stays. Its
 *   `value` is what is chosen now.
 */
export function calendar(root: HTMLElement, options?: CalendarOptions): (() => void) & {
    value: CalendarValue;
};
/**
 * What the grid shows: the days of a month, the months of a year, or the years of a decade.
 */
export type CalendarView = "days" | "months" | "years";
/**
 * The names the month buttons take while the grid shows months or years. In
 * the days the buttons keep the names the markup gives them.
 */
export type CalendarLabels = {
    /**
     * `Previous year` by default.
     */
    previousYear?: string | undefined;
    /**
     * `Next year` by default.
     */
    nextYear?: string | undefined;
    /**
     * `Previous decade` by default.
     */
    previousDecade?: string | undefined;
    /**
     * `Next decade` by default.
     */
    nextDecade?: string | undefined;
};
export type CalendarOptions = {
    /**
     * The chosen day as `YYYY-MM-DD`, the two ends of a range, or the days chosen with `multiple`.
     */
    value?: string | string[] | undefined;
    /**
     * The month to show first, as `YYYY-MM`. The month of the value, or of today, by default.
     */
    month?: string | undefined;
    /**
     * The first day that can be chosen, as `YYYY-MM-DD`.
     */
    min?: string | undefined;
    /**
     * The last day that can be chosen, as `YYYY-MM-DD`.
     */
    max?: string | undefined;
    /**
     * Choose two days and every day between them.
     */
    range?: boolean | undefined;
    /**
     * Choose any number of separate days; each click turns one on or off. `range` wins over it.
     */
    multiple?: boolean | undefined;
    /**
     * The day in the first column, 0 for Sunday to 6 for Saturday. The locale's own by default, and Monday where the browser cannot say.
     */
    weekStart?: number | undefined;
    /**
     * A BCP 47 tag for the names of months and days. The `lang` the calendar stands in by default.
     */
    locale?: string | undefined;
    /**
     * Says whether a day cannot be chosen.
     */
    disabled?: ((date: Date) => boolean) | undefined;
    /**
     * The names of the month buttons while the grid shows months or years.
     */
    labels?: CalendarLabels | undefined;
    /**
     * Takes over writing the grids: called with the
     * month to show, as `YYYY-MM`, and the view, whenever the grids do not hold them. In the days, write the
     * days `calendarMonth(month)` lists, and in the next grids the months after it; in the months or the years,
     * the cells `calendarPeriods(month, { view })` lists.
     */
    draw?: ((month: string, view: CalendarView) => void) | undefined;
};
/**
 * A month as data, for a renderer that writes the grid itself.
 */
export type CalendarMonth = {
    /**
     * The month, as `YYYY-MM`.
     */
    month: string;
    /**
     * The month and the year, as the locale writes them.
     */
    title: string;
    /**
     * The seven column headings, from the first day of the week.
     */
    weekdays: {
        name: string;
        short: string;
    }[];
    /**
     *   The weeks that hold a day of the month. `date` is `YYYY-MM-DD`, `text` the number shown, `label` the full
     *   date for assistive technology, and `outside` marks a day of the month before or after. The last three say
     *   how a `value` given with the month is drawn, for a renderer that writes the days before the behavior
     *   attaches: `selected` is `aria-selected`, `tab` the one day with `tabindex="0"`, and `range` the classes of
     *   a day in a range, empty for any other day.
     */
    weeks: {
        date: string;
        text: string;
        label: string;
        outside: boolean;
        selected: boolean;
        tab: boolean;
        range: string;
    }[][];
};
/**
 * The months of a year or the years of a decade as data, for a renderer that
 * writes the grid itself.
 */
export type CalendarPeriods = {
    /**
     * Which of the two it is.
     */
    view: "months" | "years";
    /**
     * The year, or the first and the last year of the decade, as the locale writes them.
     */
    title: string;
    /**
     * Rows of three cells.
     * `value` is `YYYY-MM` for a month and `YYYY` for a year, `text` what the cell shows and `label` its full
     * name. A decade is shown with the year before and the year after it, which are `outside`.
     */
    rows: {
        value: string;
        text: string;
        label: string;
        outside: boolean;
    }[][];
};
/**
 * A day, the two ends of a range
 * (the end is null until it is chosen), or the days chosen with `multiple`, sorted.
 */
export type CalendarValue = string | [string, string | null] | string[] | null;
