/**
 * @param {HTMLElement} root The element with the `range` class, holding a `range-start` and a `range-end`.
 * @param {{ distance?: number }} [options] `distance`: how close the two values may come, in the inputs'
 *   units. 0 by default: the thumbs may meet but not cross.
 * @returns {() => void} Removes the listener.
 */
export function range(root: HTMLElement, { distance }?: {
    distance?: number;
}): () => void;
