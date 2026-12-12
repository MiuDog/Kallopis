/**
 * @param {HTMLElement} root The element with the `toast-region` class.
 * @param {{ remove?: boolean }} [options]
 *   `remove`: false when the owner takes a toast that has left out of the document itself.
 * @returns {() => void} Removes the listeners. Toasts that are in the region stay.
 */
export function toast(root: HTMLElement, { remove: removes }?: {
    remove?: boolean;
}): () => void;
