/**
 * @param {HTMLElement} root The element with the `carousel-view` class, or a `carousel` track on its own.
 * @param {CarouselOptions} [options]
 * @returns {(() => void) & { value: string | null }} Removes the listeners and the observers. Its `value` is
 *   the current slide.
 */
export function carousel(root: HTMLElement, options?: CarouselOptions): (() => void) & {
    value: string | null;
};
export type CarouselOptions = {
    /**
     * The slide to show first: its `data-value` or `id`.
     */
    value?: string | undefined;
};
