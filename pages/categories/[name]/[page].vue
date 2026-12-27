<template>
    <div class="page">
        <UiSectionHeader :level="1" :title="name" :subtitle="subtitle">
            <template #actions>
                <UiButton to="/categories" variant="ghost" size="sm">
                    <template #icon="{ size }"><Tags :size="size" /></template>
                    All categories
                </UiButton>
            </template>
        </UiSectionHeader>

        <div class="list-filters">
            <UiSelect :model-value="sort" label="Order by" :options="SORTS" @update:model-value="(value) => show(value, idol)">
                <template #icon="{ size }"><ArrowUpDown :size="size" /></template>
            </UiSelect>
            <UiSelect v-if="idolOptions.length > 2 || idol" :model-value="idol" label="Filter by idol" :options="idolOptions" @update:model-value="(value) => show(sort, value)">
                <template #icon="{ size }"><UserRound :size="size" /></template>
            </UiSelect>
            <UiButton :to="javsPath(undefined, 1, { category: [name], idol })" size="sm">
                <template #icon="{ size }"><SlidersHorizontal :size="size" /></template>
                More filters
            </UiButton>
        </div>

        <VideoGrid :items="getJavs.Javs" empty-title="No videos in this category yet">
            <template #empty-action>
                <UiButton to="/categories" variant="primary">Browse other categories</UiButton>
            </template>
        </VideoGrid>

        <UiPagination :page="page" :last-page="getJavs.lastPage" :to="(p) => categoryPath(name, p, listQuery(sort, idol))" />
    </div>
</template>

<script setup>
import { ArrowUpDown, SlidersHorizontal, Tags, UserRound } from '@lucide/vue';

const route = useRoute();
let page = route.params.page;
let name = route.params.name;

if (isNaN(page) || !name || name.trim().length === 0) {
    throw invalidParamsError();
}

if (page == null || page == "" || page < 1) {
    page = 1;
}

const SORTS = [
    { value: 'release', label: 'Release date' },
    { value: 'popular', label: 'Most viewed' },
];

const sort = computed(() => queryOption(SORTS, route.query.sort).value);
const idol = computed(() => queryText(route.query.idol));

// The default order stays out of the address.
const listQuery = (sort, idol) => ({ sort: sort === SORTS[0].value ? undefined : sort, idol });
const show = (sort, idol) => navigateTo(categoryPath(name, 1, listQuery(sort, idol)));

const getJavs = await useListFetch('/categories/getJavsByCategories', () => ({ page, name, sort: sort.value, idol: idol.value }));

// Renamed since: to its address of now.
const currentName = getJavs.value.Category;
if (currentName && currentName !== name) {
    await navigateTo(categoryPath(currentName, page, listQuery(sort.value, idol.value)), { redirectCode: 301, replace: true });
}

const idolOptions = computed(() => [
    { value: '', label: 'All idols' },
    ...getJavs.value.Idols.map(({ name, quantity }) => ({ value: name, label: `${name} (${quantity})` })),
]);

const subtitle = computed(() => [
    videoCount(getJavs.value.total),
    idol.value,
    getJavs.value.lastPage > 1 && `Page ${page} of ${getJavs.value.lastPage}`,
].filter(Boolean).join(' · '));


usePageSeo(() => ({
    title: `${name} JAV videos`,
    description: `Watch ${videoCount(getJavs.value.total)} in the ${name} category: Japanese adult videos streaming free on JavVerse.`,
    path: categoryPath(name, page),
    page,
    // Orders and filters repeat the videos of the page without them.
    index: sort.value === SORTS[0].value && !idol.value && getJavs.value.Javs.length > 0,
}));
</script>

<style scoped lang="scss">
.list-filters {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin-bottom: var(--space-6);
}
</style>
