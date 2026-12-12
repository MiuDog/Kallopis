/**
 * Lay events out for a view: the data a renderer writes the schedule from.
 * @param {Partial<ScheduleValue>} [given] The day and the view; today's month by default.
 * @param {Omit<ScheduleOptions, 'value' | 'draw'>} [options]
 * @returns {ScheduleLayout}
 */
export function scheduleLayout(given?: Partial<ScheduleValue>, options?: Omit<ScheduleOptions, "value" | "draw">): ScheduleLayout;
/**
 * @param {HTMLElement} root The element with the `schedule-view` class.
 * @param {ScheduleOptions} [options]
 * @returns {(() => void) & { value: ScheduleValue }} Removes the listeners and the tabindex it gave the title; the
 *   view it wrote stays. Its `value` is the day and the view on show.
 */
export function schedule(root: HTMLElement, options?: ScheduleOptions): (() => void) & {
    value: ScheduleValue;
};
export type ScheduleEvent = {
    /**
     * What the event is known by; it stays the same when the event moves.
     */
    id: string;
    title: string;
    /**
     * `YYYY-MM-DD` for an all-day event, `YYYY-MM-DDTHH:mm` for another.
     */
    start: string;
    /**
     * Exclusive, in the same form as `start`.
     */
    end: string;
    allDay?: boolean | undefined;
    /**
     * A palette name for its category class, such as `blue` for `category-blue`.
     */
    category?: string | undefined;
    /**
     * Where the event opens. Without one, the event is a button.
     */
    href?: string | undefined;
};
export type ScheduleViewName = "day" | "week" | "month" | "agenda";
export type ScheduleValue = {
    date: string;
    view: ScheduleViewName;
};
/**
 * What the schedule writes, in the page's language.
 */
export type ScheduleMessages = {
    /**
     * The name of the all-day band and of an all-day event's time. `All day` by default.
     */
    allDay?: string | undefined;
    /**
     * The button for a day's other events. `+3 more` by default.
     */
    more?: ((count: number) => string) | undefined;
    /**
     * Its accessible name. `3 more events, <day>` by default.
     */
    moreLabel?: ((count: number, day: string) => string) | undefined;
    /**
     * A day's count, read with its number. `3 events` by default.
     */
    events?: ((count: number) => string) | undefined;
    /**
     * What an agenda with no events says. `No events` by default.
     */
    empty?: string | undefined;
};
export type ScheduleOptions = {
    events?: ScheduleEvent[] | undefined;
    /**
     * The day and the view to show first. Today's month by default.
     */
    value?: ScheduleValue | undefined;
    /**
     * Today, as `YYYY-MM-DD`. Give it when the schedule is rendered on a server.
     */
    today?: string | undefined;
    /**
     * A BCP 47 tag for the names. The `lang` the schedule stands in by default.
     */
    locale?: string | undefined;
    /**
     * The first day of a week, 0 for Sunday to 6 for Saturday. The locale's own by default.
     */
    weekStart?: number | undefined;
    /**
     * How many events a day of a month shows before the rest go behind its more button. 3 by default.
     */
    lanes?: number | undefined;
    /**
     * The first hour a day or a week shows at least. 8 by default.
     */
    from?: number | undefined;
    /**
     * The last hour a day or a week shows at least. 18 by default.
     */
    to?: number | undefined;
    messages?: ScheduleMessages | undefined;
    /**
     * Takes over writing the title and the body.
     */
    draw?: ((value: ScheduleValue) => void) | undefined;
};
/**
 * An event as one view shows it: a piece of it, in a lane or on the hours.
 */
export type ScheduleItem = {
    event: ScheduleEvent;
    id: string;
    title: string;
    /**
     * Its accessible name: the title and when it is, in words.
     */
    label: string;
    /**
     * The time shown beside the title, or empty.
     */
    time: string;
    allDay: boolean;
    /**
     * A short event in a month or a list: a dot, not a sheet.
     */
    plain: boolean;
    /**
     * It began before this row or this day.
     */
    continued: boolean;
    /**
     * It goes on after this row or this day.
     */
    continues: boolean;
    /**
     * In a lane: the day it starts on in its row, from 1.
     */
    column: number;
    /**
     * In a lane: how many days it covers in its row.
     */
    span: number;
    /**
     * In a lane: its lane, from 0.
     */
    lane: number;
    /**
     * On the hours: where it begins, in hours.
     */
    start: number;
    /**
     * On the hours: where it ends, in hours.
     */
    end: number;
    /**
     * On the hours: how many events stand side by side where it does.
     */
    lanes: number;
    /**
     * Its classes beyond `schedule-event`, as the contract names them.
     */
    classes: string;
};
export type ScheduleDay = {
    /**
     * `YYYY-MM-DD`.
     */
    date: string;
    /**
     * Its number.
     */
    text: string;
    /**
     * The whole date, in words.
     */
    label: string;
    /**
     * The whole date and how many events it holds, for its number's accessible name.
     */
    summary: string;
    /**
     * A short name for a column heading, such as `Thu 13`.
     */
    heading: string;
    today: boolean;
    /**
     * A day of a month before or after.
     */
    outside: boolean;
    /**
     * How many events it holds.
     */
    count: number;
    /**
     * How many of them are behind its more button.
     */
    hidden: number;
    /**
     * In a month, the pieces that start in it on a shown lane; in a list, all of its events.
     */
    items: ScheduleItem[];
    /**
     * Every event it holds, for its more button's list.
     */
    all: ScheduleItem[];
};
export type ScheduleLayout = {
    value: ScheduleValue;
    /**
     * The period, as the locale writes it.
     */
    title: string;
    today: string;
    /**
     * The value's date one period back.
     */
    previous: string;
    /**
     * The value's date one period on.
     */
    next: string;
    weekdays: {
        name: string;
        short: string;
    }[];
    /**
     * A month's weeks.
     */
    weeks: {
        days: ScheduleDay[];
        lanes: number;
    }[];
    /**
     * A day's or a week's days, with their events on the hours in `items`.
     */
    days: ScheduleDay[];
    /**
     * The all-day band's events of a day or a week.
     */
    allDay: ScheduleItem[];
    /**
     * The first hour shown.
     */
    from: number;
    /**
     * The last hour shown.
     */
    to: number;
    /**
     * The labels of the hours, from `from` to `to`.
     */
    rail: string[];
    /**
     * The agenda's days that hold an event, with their events in `items`.
     */
    agenda: ScheduleDay[];
    words: Required<Pick<ScheduleMessages, "allDay" | "empty">>;
};
