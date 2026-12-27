/** How far each video was watched on this device. */
export function useWatchProgress() {
    const { cookie, entries } = useNuxtApp().$watchProgress;

    return {
        /** Part watched, from 0 (not started) to 1 (finished). */
        part(id: number): number {
            const entry = entries.value.get(id);
            return entry ? watchedPart(entry) : 0;
        },
        /** Second to go on from: 0 for a video not started or already finished. */
        resumeAt(id: number): number {
            const entry = entries.value.get(id);
            return entry && !isFinished(entry) ? entry.seconds : 0;
        },
        /** Ids of the videos started and not finished, the last watched first. */
        unfinished: (): number[] => [...entries.value.values()].filter((entry) => !isFinished(entry)).map(({ id }) => id).reverse(),
        save(id: number, seconds: number, duration: number) {
            const value = addProgress(cookie.value, id, seconds, duration);
            if (value) cookie.value = value;
        },
    };
}
