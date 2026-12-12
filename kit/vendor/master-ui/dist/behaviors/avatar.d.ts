/**
 * @param {HTMLElement} root The element with the `avatar` class.
 * @returns {() => void} Removes the listeners and the observer; the photo and the fallback keep the state they have.
 */
export function avatar(root: HTMLElement): () => void;
