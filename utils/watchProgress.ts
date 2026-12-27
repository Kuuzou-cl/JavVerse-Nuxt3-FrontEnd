// How far each video was watched, as kept in the `progress` cookie: "id.seconds.duration" joined
// with "_", the last watched at the end. Compact on purpose: browsers drop cookies over 4 KB.
export interface WatchProgress {
    id: number;
    seconds: number;
    duration: number;
}

const MAX_VIDEOS = 100;
const MIN_SECONDS = 30;      // opened by mistake or just to have a look
const MIN_DURATION = 120;    // shorter is an ad: on some phones it plays in the player's own video
const FINISHED_AT = 0.95;    // the rest is credits

export function parseProgress(value: unknown): WatchProgress[] {
    if (typeof value !== 'string') return [];
    return value.split('_').flatMap((entry) => {
        const match = entry.match(/^(\d{1,10})\.(\d{1,6})\.(\d{1,6})$/);
        if (!match) return [];
        const [id, seconds, duration] = match.slice(1).map(Number) as [number, number, number];
        return duration > 0 ? [{ id, seconds, duration }] : [];
    });
}

/** The cookie with this position in it, or null if it is not worth noting. */
export function addProgress(value: unknown, id: number, seconds: number, duration: number): string | null {
    if (!(seconds >= MIN_SECONDS) || !(duration >= MIN_DURATION) || !Number.isFinite(duration)) return null;
    const others = parseProgress(value).filter((other) => other.id !== id);
    return [...others, { id, seconds: Math.floor(Math.min(seconds, duration)), duration: Math.floor(duration) }]
        .slice(-MAX_VIDEOS)
        .map((entry) => `${entry.id}.${entry.seconds}.${entry.duration}`)
        .join('_');
}

export const isFinished = ({ seconds, duration }: WatchProgress): boolean => seconds >= duration * FINISHED_AT;

/** Part of the video already watched, from 0 to 1. */
export const watchedPart = (entry: WatchProgress): number => (isFinished(entry) ? 1 : entry.seconds / entry.duration);

/** 3725 -> "1:02:05" */
export function clockTime(total: number): string {
    const pad = (value: number) => String(value).padStart(2, '0');
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const seconds = Math.floor(total % 60);
    return hours ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${minutes}:${pad(seconds)}`;
}
