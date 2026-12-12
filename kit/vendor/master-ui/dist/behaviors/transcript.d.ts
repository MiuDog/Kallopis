/**
 * @param {HTMLElement} root The element with the `transcript` class.
 * @param {TranscriptOptions} [options]
 * @returns {() => void} Removes everything the behavior added.
 */
export function transcript(root: HTMLElement, options?: TranscriptOptions): () => void;
export { clock };
export type TranscriptOptions = {
    /**
     * The media to follow, when `aria-controls` does not name it.
     */
    media?: HTMLMediaElement | undefined;
    /**
     * The track to write the cues from, when the list is empty: the media's first
     * captions or subtitles track by default.
     */
    track?: TextTrack | undefined;
    /**
     * Whether to write the cues from the track when the list is empty: true.
     */
    draw?: boolean | undefined;
};
import { clock } from './internal.js';
