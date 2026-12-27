const SAVE_EVERY = 5000; // the player tells its position several times a second

/** Notes the position of the video of this page. Returns what to call with each position. */
export function useProgressTracker(id: number) {
    const { save } = useWatchProgress();
    let last: { seconds: number; duration: number } | null = null; // not saved yet
    let savedAt = 0;

    function flush() {
        if (!last) return;
        save(id, last.seconds, last.duration);
        last = null;
        savedAt = Date.now();
    }

    // Phones may close a hidden page without any other notice.
    const onHidden = () => { if (document.visibilityState === 'hidden') flush(); };

    onMounted(() => {
        document.addEventListener('visibilitychange', onHidden);
        window.addEventListener('pagehide', flush);
    });
    onBeforeUnmount(() => {
        document.removeEventListener('visibilitychange', onHidden);
        window.removeEventListener('pagehide', flush);
        flush();
    });

    return (seconds: number, duration: number) => {
        last = { seconds, duration };
        if (Date.now() - savedAt >= SAVE_EVERY) flush();
    };
}
