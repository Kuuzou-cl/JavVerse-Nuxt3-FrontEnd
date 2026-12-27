<template>
    <article class="feature-card">
        <div class="feature-card__inner">
            <div class="feature-card__media">
                <NuxtLink :to="javPath(data.code)" class="feature-card__cover" tabindex="-1" aria-hidden="true">
                    <MediaThumb :src="data.poster" alt="" :label="data.code" :eager="eager" :progress="watched" />
                </NuxtLink>
                <FavoriteButton class="feature-card__favorite" :id="data.id" :code="data.code" />
            </div>
            <div class="feature-card__body">
                <span class="feature-card__code">{{ data.code }}</span>
                <h3 class="feature-card__title">
                    <NuxtLink :to="javPath(data.code)" class="feature-card__title-link">
                        <span v-if="data.title" class="visually-hidden">{{ data.code }}: </span>{{ data.title || data.code }}
                        <span v-if="watched" class="visually-hidden">({{ Math.round(watched * 100) }}% watched)</span>
                    </NuxtLink>
                </h3>
                <ul v-if="data.categories?.length" class="chip-list" aria-label="Categories">
                    <li v-for="category in data.categories.slice(0, 4)" :key="category.id">
                        <UiChip size="sm" :to="categoryPath(category.name)">{{ category.name }}</UiChip>
                    </li>
                </ul>
                <p v-if="data.idols?.[0]" class="feature-card__idol">
                    <UserRound :size="14" />
                    <NuxtLink :to="idolPath(data.idols[0].name)">{{ data.idols[0].name }}</NuxtLink>
                </p>
            </div>
        </div>
    </article>
</template>

<script setup>
import { UserRound } from '@lucide/vue';

// Featured video (home page): cover, code, title, up to four categories and an idol.
const props = defineProps({
    data: { type: Object, required: true },
    eager: { type: Boolean, default: false },
});

const { part } = useWatchProgress();
const watched = computed(() => part(props.data.id));
</script>

<style scoped lang="scss">
.feature-card {
    container-type: inline-size;
    height: 100%;
}

// Layout follows the card's own width (container query), not the viewport.
.feature-card__inner {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-card);
    background: var(--color-surface-elevated);
    transition: border-color var(--duration-fast) var(--ease);

    &:hover {
        border-color: var(--color-border-strong);
    }

    :deep(.media-thumb) {
        border-radius: 0;
    }
}

.feature-card__media {
    position: relative;
}

.feature-card__cover {
    display: block;
    height: 100%;
}

.feature-card__favorite {
    position: absolute;
    top: var(--space-2);
    right: var(--space-2);
}

@container (min-width: 560px) {
    .feature-card__inner {
        flex-direction: row;
    }

    .feature-card__media {
        flex: 0 0 52%;
    }

    .feature-card__media :deep(.media-thumb) {
        height: 100%;
        min-height: 100%;
        background: none; // the cover is centred when the text is taller
    }
}

.feature-card__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--space-3);
    min-width: 0;
    padding: var(--space-4);
}

.feature-card__code {
    color: var(--color-primary-light);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
    letter-spacing: 0.06em;
    text-transform: uppercase;
}

.feature-card__title {
    display: -webkit-box;
    margin: 0;
    overflow: hidden;
    font-size: var(--font-size-md);
    font-weight: var(--font-weight-semibold);
    line-height: var(--line-height-tight);
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
}

.feature-card__title-link {
    color: var(--color-text);

    &:hover {
        color: var(--color-primary-light);
    }
}

.feature-card__idol {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin: auto 0 0;
    color: var(--color-text-secondary);
    font-size: var(--font-size-sm);

    a {
        color: var(--color-text-secondary);

        &:hover {
            color: var(--color-text);
        }
    }
}
</style>
