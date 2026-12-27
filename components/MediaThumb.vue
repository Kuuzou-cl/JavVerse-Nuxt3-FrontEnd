<template>
    <div class="media-thumb" :class="`media-thumb--${ratio}`">
        <img
            ref="img"
            class="media-thumb__img"
            :src="imageSrc"
            :alt="alt"
            :loading="eager ? 'eager' : 'lazy'"
            :fetchpriority="eager ? 'high' : undefined"
            decoding="async"
            @error="failed = true"
        >
        <PreviewClip v-if="preview" :key="preview" :src="preview" />
        <span v-if="progress > 0" class="media-thumb__progress" :style="{ '--progress': progress }" />
        <div v-if="$slots.default" class="media-thumb__overlay">
            <slot />
        </div>
    </div>
</template>

<script setup>
// Lazy image: a video cover, always whole, or a 3:4 portrait, cropped to fill. Falls back to a synthetic placeholder when the
// image is missing or fails to load (and always in placeholder-media mode).
const props = defineProps({
    src: { type: String, default: '' },
    alt: { type: String, default: '' },
    ratio: { type: String, default: 'video' }, // video (cover) | portrait (3:4)
    label: { type: String, default: '' },      // text drawn on the fallback image
    eager: { type: Boolean, default: false },
    preview: { type: String, default: '' },    // clip to play over the image now (useHoverPreview)
    progress: { type: Number, default: 0 },    // part already watched, 0 to 1: bar at the bottom
});

const placeholderMode = usePlaceholderMedia();
const failed = ref(false);

const img = ref(null);

onMounted(() => {
    // A server-rendered <img> can fail before hydration, when @error is not yet bound.
    if (img.value?.complete && img.value.naturalWidth === 0) failed.value = true;
});

watch(() => props.src, () => { failed.value = false; });

const imageSrc = computed(() => {
    if (props.src && !failed.value && !placeholderMode) return props.src;
    const [width, height] = props.ratio === 'portrait' ? [300, 400] : [640, 430];
    return placeholderImage(props.label || props.alt, { width, height, label: props.label });
});
</script>

<style scoped lang="scss">
.media-thumb {
    position: relative;
    overflow: hidden;
    border-radius: var(--radius-card);
    background: var(--color-surface-elevated);
    aspect-ratio: var(--cover-ratio);
}

.media-thumb--portrait {
    aspect-ratio: 3 / 4;
}

.media-thumb__img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
}

.media-thumb--portrait .media-thumb__img {
    object-fit: cover;
}

.media-thumb__progress {
    position: absolute;
    inset: auto 0 0;
    height: 4px;
    background: var(--color-overlay);

    &::after {
        content: '';
        position: absolute;
        inset: 0;
        background: var(--color-primary);
        transform: scaleX(var(--progress));
        transform-origin: left;
    }
}

.media-thumb__overlay {
    position: absolute;
    inset: 0;
    padding: var(--space-2);
    pointer-events: none;
}
</style>
