<template>
    <div class="video-intro">
        <img v-if="poster && state !== 'playing'" class="video-intro__poster" :src="poster" alt="">
        <!-- In the page from the start: a browser only lets it play with sound if the visitor's own click touches it. -->
        <video
            v-show="state === 'playing'"
            ref="video"
            class="video-intro__video"
            playsinline
            preload="none"
            @click="onVideoClick"
            @playing="onPlaying"
            @timeupdate="onTime"
            @ended="onEnded"
            @error="onError"
        />

        <button v-if="state !== 'playing'" type="button" class="video-intro__play" :disabled="state === 'loading'" aria-label="Play video" @click="start">
            <LoaderCircle v-if="state === 'loading'" class="video-intro__spinner" :size="32" aria-hidden="true" />
            <Play v-else :size="32" fill="currentColor" aria-hidden="true" />
        </button>

        <template v-else>
            <span class="video-intro__label">Ad</span>
            <div class="video-intro__actions">
                <UiButton size="sm" @click="toggleMuted">{{ muted ? 'Unmute' : 'Mute' }}</UiButton>
                <UiButton v-if="ad.clickThrough" size="sm" @click="open">Visit site</UiButton>
                <UiButton size="sm" :disabled="wait > 0" @click="skip">{{ wait > 0 ? `Skip in ${wait}` : 'Skip' }}</UiButton>
            </div>
        </template>
    </div>
</template>

<script setup>
import { LoaderCircle, Play } from '@lucide/vue';

// The ad before a video, for visitors whose ad blocker stops Bunny's player from showing it.
// Whatever fails, `done` is emitted and the video follows.
defineProps({
    poster: { type: String, default: '' },
});
const emit = defineEmits(['done']);

const LOAD_LIMIT = 5000;  // to find an ad
const STALL_LIMIT = 8000; // without the ad moving forward

const video = ref(null);
const state = ref('ready'); // ready | loading | playing
const muted = ref(false);
const elapsed = ref(0);
const ad = shallowRef(null);
const wait = computed(() => Math.max(0, Math.ceil((ad.value?.skipAfter ?? 0) - elapsed.value)));

const called = new Set();
let abort;
let stallTimer;
let finished = false;

function call(name) {
    if (called.has(name)) return;
    called.add(name);
    callVastUrls(ad.value?.tracking[name]);
}

function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(stallTimer);
    emit('done');
}

function fail(code) {
    if (finished) return;
    callVastUrls(ad.value?.errors, code);
    finish();
}

function watchStall() {
    clearTimeout(stallTimer);
    stallTimer = setTimeout(() => fail(402), STALL_LIMIT);
}

async function start() {
    state.value = 'loading';
    video.value.load(); // inside the click, see the template
    abort = new AbortController();
    const limit = setTimeout(() => abort.abort(), LOAD_LIMIT);
    try {
        const source = await $fetch('/spot/source', { signal: abort.signal });
        ad.value = source?.url ? await loadVideoAd(source.url, abort.signal) : null;
    } catch {
        ad.value = null;
    }
    clearTimeout(limit);
    if (finished) return;
    if (!ad.value) return finish();

    video.value.src = ad.value.media;
    watchStall();
    try {
        await video.value.play();
    } catch (error) {
        if (finished) return;
        if (error?.name !== 'NotAllowedError') return fail(405);
        // Not with sound, then.
        video.value.muted = true;
        muted.value = true;
        video.value.play().catch(() => fail(405));
    }
}

function onPlaying() {
    state.value = 'playing';
    if (called.has('impression')) return;
    called.add('impression');
    callVastUrls(ad.value.impressions);
    call('creativeView');
    call('start');
}

function onTime() {
    if (finished || !ad.value) return;
    const { currentTime, duration } = video.value;
    if (currentTime > elapsed.value) watchStall();
    elapsed.value = currentTime;
    for (const point of ad.value.progress) {
        if (currentTime < point.at || called.has(point)) continue;
        called.add(point);
        callVastUrls([point.url]);
    }
    if (!Number.isFinite(duration)) return;
    if (currentTime >= duration * 0.25) call('firstQuartile');
    if (currentTime >= duration * 0.5) call('midpoint');
    if (currentTime >= duration * 0.75) call('thirdQuartile');
}

function onEnded() {
    call('complete');
    finish();
}

function onError() {
    if (ad.value) fail(405); // the empty video of `start` does not count
}

function skip() {
    call('skip');
    finish();
}

function toggleMuted() {
    muted.value = !muted.value;
    video.value.muted = muted.value;
}

// The first click opens the advertiser and pauses; the next one goes on with the ad.
function onVideoClick() {
    if (!video.value.paused) return open();
    watchStall();
    video.value.play().catch(() => fail(405));
}

function open() {
    if (!ad.value.clickThrough) return;
    window.open(ad.value.clickThrough, '_blank', 'noopener');
    callVastUrls(ad.value.clickTracking);
    clearTimeout(stallTimer);
    video.value.pause();
}

onBeforeUnmount(() => {
    finished = true;
    abort?.abort();
    clearTimeout(stallTimer);
});
</script>

<style scoped lang="scss">
.video-intro {
    position: absolute;
    inset: 0;
}

.video-intro__poster,
.video-intro__video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

.video-intro__poster {
    object-fit: cover;
}

.video-intro__video {
    object-fit: contain;
    cursor: pointer;
}

.video-intro__play {
    position: absolute;
    top: 50%;
    left: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 72px;
    height: 72px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: var(--color-primary);
    color: var(--color-on-primary);
    cursor: pointer;
    transform: translate(-50%, -50%);

    &:hover {
        background: var(--color-primary-hover);
        color: var(--color-on-primary-hover);
    }
}

.video-intro__spinner {
    animation: video-intro-spin 800ms linear infinite;
}

.video-intro__label {
    position: absolute;
    top: var(--space-3);
    left: var(--space-3);
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-sm);
    background: var(--color-overlay);
    color: var(--color-text);
    font-size: var(--font-size-xs);
}

.video-intro__actions {
    position: absolute;
    right: var(--space-3);
    bottom: var(--space-3);
    display: flex;
    gap: var(--space-2);
}

@keyframes video-intro-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
