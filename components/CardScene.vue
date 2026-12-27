<template>
    <article class="video-card" :class="{ 'has-preview': data.preview }" v-on="clip.handlers">
        <NuxtLink :to="javPath(data.code)" class="video-card__link">
            <MediaThumb
                :src="data.poster"
                :alt="''"
                :label="data.code"
                :eager="eager"
                :preview="clip.src.value"
                :progress="watched"
            >
                <span class="video-card__code">{{ data.code }}</span>
            </MediaThumb>
            <component :is="`h${headingLevel}`" class="video-card__title">
                <span v-if="data.title" class="visually-hidden">{{ data.code }}: </span>{{ data.title || data.code }}
                <span v-if="watched" class="visually-hidden">({{ Math.round(watched * 100) }}% watched)</span>
            </component>
        </NuxtLink>
        <FavoriteButton class="video-card__favorite" :id="data.id" :code="data.code" />
        <p v-if="idolName" class="video-card__meta">{{ idolName }}</p>
    </article>
</template>

<script setup>
// Video card: whole cover, code badge and title (the code until the video has one).
const props = defineProps({
    data: { type: Object, required: true },
    eager: { type: Boolean, default: false }, // first row: load immediately (LCP)
    headingLevel: { type: Number, default: 3 }, // keeps the page outline without skipped levels
});

const clip = useClipPreview(() => props.data.preview);
const { part } = useWatchProgress();
const watched = computed(() => part(props.data.id));
const idolName = computed(() => props.data.idols?.[0]?.name ?? '');
</script>

<style scoped lang="scss">
.video-card {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 0;
}

.video-card__link {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    border-radius: var(--radius-card);
    color: var(--color-text);

    &:hover {
        color: var(--color-text);
    }

    &:hover .video-card__title {
        color: var(--color-primary-light);
    }

    :deep(.media-thumb) {
        transition: transform var(--duration-base) var(--ease);
    }

    &:hover :deep(.media-thumb) {
        transform: translateY(-2px);
    }
}

// Holding a finger on the card plays its clip: without the menu of iPhones for links, which cannot
// be stopped from the script, nor selecting the title.
@media (pointer: coarse) {
    .has-preview .video-card__link,
    .has-preview .video-card__link :deep(img) {
        user-select: none;
        -webkit-touch-callout: none;
        -webkit-user-drag: none;
    }
}

.video-card__favorite {
    position: absolute;
    top: var(--space-2);
    right: var(--space-2);
}

.video-card__code {
    display: inline-block;
    padding: 2px var(--space-2);
    border-radius: var(--radius-sm);
    background: var(--color-overlay);
    color: var(--color-text);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
    letter-spacing: 0.03em;
}

.video-card__title {
    display: -webkit-box;
    margin: 0;
    overflow: hidden;
    color: var(--color-text);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-medium);
    line-height: var(--line-height-tight);
    transition: color var(--duration-fast) var(--ease);
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
}

.video-card__meta {
    margin: 0;
    overflow: hidden;
    color: var(--color-text-secondary);
    font-size: var(--font-size-sm);
    text-overflow: ellipsis;
    white-space: nowrap;
}
</style>
