import type { MaybeRefOrGetter } from 'vue';

// Time over the card before anything is downloaded: crossing the grid must not start clips.
const HOVER_DELAY = 300;
// Time with the finger still on the card. Less than what phones wait to open the menu of a link.
const PRESS_DELAY = 400;
// Finger movement, in pixels, that is a scroll and no longer a press.
const PRESS_MOVE = 10;

/**
 * Plays the short clip of a video card while the mouse is over it or a finger is held on it. Bind
 * `handlers` to the card (`v-on="handlers"`) and pass `src` to MediaThumb: it is '' except while
 * the clip has to play. A press only counts on a link of the card, which it does not open.
 * Never with reduced motion, with data saving or before the age notice is accepted.
 */
export function useClipPreview(preview: MaybeRefOrGetter<string | null | undefined>) {
    const placeholderMode = usePlaceholderMedia();
    const ageGate = useAgeGate();
    const active = ref(false);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let press: { id: number, x: number, y: number } | null = null; // the finger on the card
    let skipClick = false; // the one that some browsers send when the finger is lifted

    function allowed() {
        if (!toValue(preview) || placeholderMode || ageGate.required.value) return false;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
        return !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    }

    function start(delay: number) {
        clearTimeout(timer);
        timer = setTimeout(() => {
            active.value = true;
            skipClick = press !== null;
        }, delay);
    }

    function stop() {
        clearTimeout(timer);
        active.value = false;
        press = null;
    }

    const handlers = {
        pointerenter(event: PointerEvent) {
            if (event.pointerType === 'mouse' && allowed()) start(HOVER_DELAY);
        },
        pointerdown(event: PointerEvent) {
            skipClick = false;
            if (event.pointerType !== 'touch') return;
            stop(); // a second finger ends it too
            if (!event.isPrimary || !(event.target as Element).closest('a') || !allowed()) return;
            press = { id: event.pointerId, x: event.clientX, y: event.clientY };
            start(PRESS_DELAY);
        },
        pointermove(event: PointerEvent) {
            if (!press || active.value || event.pointerId !== press.id) return;
            if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > PRESS_MOVE) stop();
        },
        pointerup(event: PointerEvent) {
            if (event.pointerType === 'touch') stop();
        },
        pointerleave: stop,
        pointercancel: stop,
        // The menu of the link and dragging it, which a long press would also start.
        contextmenu(event: Event) {
            if (press) event.preventDefault();
        },
        dragstart(event: Event) {
            if (press) event.preventDefault();
        },
        clickCapture(event: Event) {
            if (!skipClick) return;
            skipClick = false;
            event.preventDefault();
            event.stopPropagation();
        },
    };

    onBeforeUnmount(stop);

    return { src: computed(() => (active.value ? toValue(preview) || '' : '')), handlers };
}
