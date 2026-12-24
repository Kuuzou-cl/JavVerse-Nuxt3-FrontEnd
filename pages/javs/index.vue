<template>
    <div class="page">
        <UiSectionHeader :level="1" title="All videos" :subtitle="subtitle">
            <template #actions>
                <UiSelect :model-value="sort.value" label="Order by" :options="SORTS" @update:model-value="(value) => navigateTo(javsPath(value))">
                    <template #icon="{ size }"><ArrowUpDown :size="size" /></template>
                </UiSelect>
            </template>
        </UiSectionHeader>

        <VideoGrid :items="list.Javs" />

        <UiPagination :page="page" :last-page="list.lastPage" :to="(p) => javsPath(sort.value, p)" />
    </div>
</template>

<script setup>
import { ArrowUpDown } from '@lucide/vue';

// `value` is the ?sort= of the address; the rest is what the API expects.
const SORTS = [
    { value: 'latest', label: 'Latest added', order: 'id', order2: 'desc' },
    { value: 'release', label: 'Release date', order: 'release_date', order2: 'desc' },
    { value: 'code', label: 'Code', order: 'code', order2: 'asc' },
];

const route = useRoute();
const sort = computed(() => queryOption(SORTS, route.query.sort));
const page = computed(() => Math.max(1, parseInt(queryText(route.query.page), 10) || 1));

const list = await useListFetch('/javs/getjavbypage', () => ({
    page: page.value,
    order: sort.value.order,
    order2: sort.value.order2,
}));

const subtitle = computed(() => [
    videoCount(list.value.total),
    list.value.lastPage > 1 && `Page ${page.value} of ${list.value.lastPage}`,
].filter(Boolean).join(' · '));

// The router keeps the scroll position when only the query changes.
watch(page, () => window.scrollTo({ top: 0 }));

usePageSeo(() => ({
    title: 'Latest JAV videos',
    description: `Browse all ${list.value.total} Japanese adult videos on JavVerse, streaming free: the latest added, by release date or by code.`,
    path: page.value > 1 ? `/javs?page=${page.value}` : '/javs',
    page: page.value,
    index: sort.value === SORTS[0] && list.value.Javs.length > 0,
}));
</script>
