/**
 * @param {HTMLElement} root The element with the `vote` class, holding a `vote-up` and a `vote-down`.
 * @returns {() => void} Removes the listeners.
 */
export function vote(root: HTMLElement): () => void;
