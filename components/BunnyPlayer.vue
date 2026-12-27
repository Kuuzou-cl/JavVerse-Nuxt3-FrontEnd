<template>
    <div class="bunny-player">
        <VideoIntro v-if="canPlay && intro === 'on'" :key="src" :poster="poster" @done="intro = 'done'" />
        <iframe
            v-else-if="canPlay"
            :key="frameUrl"
            ref="frame"
            class="bunny-player__frame"
            :src="frameUrl"
            :title="title"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowfullscreen
            @load="listenToPlayer"
        />
        <template v-else>
            <img v-if="poster" class="bunny-player__poster" :src="poster" alt="">
            <p v-if="!placeholderMode && !embedUrl" class="bunny-player__message" role="status">
                <VideoOff :size="24" aria-hidden="true" />
                This video is not available right now.
            </p>
        </template>
    </div>
</template>

<script setup>
import { VideoOff } from '@lucide/vue';

// 16:9 box with Bunny Stream's player (controls, quality, fullscreen and ads
// are configured in the Bunny library). In placeholder-media mode no video
// loads: only the synthetic poster is shown.
const props = defineProps({
    src: { type: String, default: '' },     // value of the `video` column
    title: { type: String, required: true }, // accessible name of the iframe
    poster: { type: String, default: '' },  // shown when there is no playable video
    startAt: { type: Number, default: 0 },  // second to start from; read once per video
});
const emit = defineEmits(['time']); // (seconds, duration) while the video plays

const placeholderMode = usePlaceholderMedia();
const ageGate = useAgeGate(); // the player loads once the age notice is accepted
const embedUrl = computed(() => (placeholderMode ? null : bunnyEmbedUrl(props.src)));
const canPlay = computed(() => Boolean(embedUrl.value) && !ageGate.required.value);

// With an ad blocker Bunny's player cannot show its ad: VideoIntro shows it before the player.
const intro = ref('off'); // off | on | done
// Not `startAt` itself: the address must not change, and load the player again, while it plays.
const start = ref(props.startAt);
const restarted = ref(false);
// The visitor already pressed play to see the ad, or asked to start again. Not with `autoplay` in
// the address: Bunny's player ignores it together with `preload=false`.
const playWhenReady = computed(() => intro.value === 'done' || restarted.value);
let ordered = false; // to play, once per load of the player
const frameUrl = computed(() => {
    const url = new URL(embedUrl.value);
    if (start.value > 0) url.searchParams.set('t', String(Math.floor(start.value)));
    return url.toString();
});
watch(() => props.src, () => {
    start.value = props.startAt;
    restarted.value = false;
    moving = false;
});

onMounted(() => {
    watch([canPlay, () => props.src], async ([can]) => {
        intro.value = 'off';
        if (PLAYER_ZONE && can && !ageGate.crawler.value && await usePlayerZoneBlocked()) intro.value = 'on';
    }, { immediate: true });
});

// For the statistics, the first time each video plays; and its position, to go on from it another
// day. Bunny's player tells both with the messages of player.js (https://docs.bunny.net/stream/playback-api).
const frame = ref(null);
const visitEvent = useVisitEvent();
let played = '';
let moving = false; // the player has told a position of this video

function callPlayer(method, data) {
    frame.value?.contentWindow?.postMessage(
        JSON.stringify({ context: 'player.js', version: '0.0.11', method, ...data }),
        new URL(embedUrl.value).origin,
    );
}

const askPlayer = (value) => callPlayer('addEventListener', { value, listener: `visit-${value}` });

// Asking twice does no harm: the player knows each listener by its name.
function listenToPlayer() {
    ordered = false;
    askPlayer('ready');
    askPlayer('play');
    askPlayer('timeupdate');
}

/** Plays the video from the beginning. */
function restart() {
    if (moving) {
        callPlayer('setCurrentTime', { value: 0 });
        callPlayer('play');
        return;
    }
    // Before it plays, the player would still jump to `t`: load it without it.
    restarted.value = true;
    start.value = 0;
}

defineExpose({ restart });

function onMessage({ source, data }) {
    if (!frame.value || source !== frame.value.contentWindow || typeof data !== 'string') return;
    let message;
    try {
        message = JSON.parse(data);
    } catch {
        return;
    }
    if (message?.context !== 'player.js') return;
    if (message.event === 'ready') {
        askPlayer('play');
        askPlayer('timeupdate');
        if (playWhenReady.value && !ordered) {
            ordered = true;
            callPlayer('play');
        }
    }
    if (message.event === 'timeupdate') {
        const { seconds, duration } = message.value ?? {};
        if (!Number.isFinite(seconds) || !Number.isFinite(duration)) return;
        moving = true; // from here on `restart` can move it
        emit('time', seconds, duration);
    }
    if (message.event === 'play' && played !== props.src) {
        played = props.src;
        visitEvent('play');
    }
}

onMounted(() => {
    window.addEventListener('message', onMessage);
    // The server already sends the iframe: it may have loaded before this code ran.
    if (frame.value) listenToPlayer();
});
onBeforeUnmount(() => window.removeEventListener('message', onMessage));
</script>

<style scoped lang="scss">
.bunny-player {
    position: relative;
    overflow: hidden;
    border-radius: var(--radius-card);
    background: #000;
    aspect-ratio: var(--player-ratio);
}

.bunny-player__frame,
.bunny-player__poster {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border: 0;
}

.bunny-player__poster {
    object-fit: cover;
    opacity: 0.4;
}

.bunny-player__message {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    margin: 0;
    padding: var(--space-4);
    color: var(--color-text);
    font-weight: var(--font-weight-medium);
    text-align: center;
}
</style>
