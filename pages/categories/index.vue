<template>
    <div class="page">
        <UiSectionHeader :level="1" title="All categories" :subtitle="`${allCategories.length} categories`" />

        <div class="category-filter">
            <UiInput v-model="filter" label="Filter categories" hide-label type="search" placeholder="Filter categories" autocomplete="off">
                <template #icon="{ size }"><ListFilter :size="size" /></template>
            </UiInput>
        </div>

        <ul v-if="visibleCategories.length" class="category-grid">
            <li v-for="category in visibleCategories" :key="category.id">
                <NuxtLink :to="categoryPath(category.name)" class="category-tile">
                    <span class="category-tile__name">{{ category.name }}</span>
                    <span class="category-tile__count">{{ category.countJav }}<span class="visually-hidden">{{ category.countJav === 1 ? ' video' : ' videos' }}</span></span>
                </NuxtLink>
            </li>
        </ul>
        <UiEmptyState
            v-else
            :title="filter ? 'No matching categories' : 'No categories yet'"
            :description="filter ? `Nothing matches “${filter}”.` : ''"
        >
            <template #icon="{ size }"><Tags :size="size" /></template>
            <UiButton v-if="filter" @click="filter = ''">Clear filter</UiButton>
        </UiEmptyState>
    </div>
</template>

<script setup>
import { ListFilter, Tags } from '@lucide/vue';


const runtimeConfig = useRuntimeConfig();
const api = runtimeConfig.public.apiBase;

const { data: getCategories, error } = await useFetch(api + '/categories/getCategories');

if (error.value) {
    throw loadFailedError();
}

if (getCategories.value.Response == null) {
    throw deadEndError();
}

const allCategories = getCategories.value.Response;

usePageSeo({
    title: 'JAV categories',
    description: `Find Japanese adult videos by category: ${allCategories.length} categories on JavVerse, streaming free.`,
    path: '/categories',
});

// Client-side filter over the list already loaded (no extra requests).
const filter = ref('');
const visibleCategories = computed(() => {
    const term = filter.value.trim().toLowerCase();
    return term ? allCategories.filter((c) => c.name.toLowerCase().includes(term)) : allCategories;
});
</script>

<style scoped lang="scss">
.category-filter {
    max-width: 360px;
    margin-bottom: var(--space-6);
}

.category-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr));
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;

    @media (max-width: 575.98px) {
        grid-template-columns: repeat(2, 1fr);
    }
}

.category-tile {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2);
    height: 48px;
    padding: 0 var(--space-4);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-button);
    background: var(--color-surface-elevated);
    color: var(--color-text);
    font-weight: var(--font-weight-medium);
    transition:
        background-color var(--duration-fast) var(--ease),
        border-color var(--duration-fast) var(--ease);

    .category-tile__name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    &:hover {
        border-color: var(--color-border-strong);
        background: var(--color-surface-elevated-hover);
        color: var(--color-text);

        .category-tile__count {
            color: var(--color-primary-light);
        }
    }
}

.category-tile__count {
    color: var(--color-text-secondary);
    font-size: var(--font-size-sm);
    font-variant-numeric: tabular-nums;
    transition: color var(--duration-fast) var(--ease);
}
</style>
