<template>
    <div class="page">
        <UiSectionHeader :level="1" title="All videos" :subtitle="subtitle">
            <template #actions>
                <UiSelect :model-value="sort.value" label="Order by" :options="SORTS" @update:model-value="(value) => navigateTo(javsPath(value, 1, filters))">
                    <template #icon="{ size }"><ArrowUpDown :size="size" /></template>
                </UiSelect>
            </template>
        </UiSectionHeader>

        <div class="video-filters" role="group" aria-label="Filters">
            <!-- Always on its first option: what is chosen goes to the chips below. -->
            <UiSelect v-if="categoryOptions.length > 1" model-value="" label="Add a category" :options="categoryOptions" @update:model-value="addCategory">
                <template #icon="{ size }"><Tags :size="size" /></template>
            </UiSelect>
            <UiSelect :model-value="filters.idol" label="Filter by idol" :options="idolOptions" @update:model-value="(idol) => show({ idol })">
                <template #icon="{ size }"><UserRound :size="size" /></template>
            </UiSelect>
            <UiSelect :model-value="filters.year" label="Filter by year" :options="yearOptions" @update:model-value="(year) => show({ year })">
                <template #icon="{ size }"><CalendarDays :size="size" /></template>
            </UiSelect>
        </div>

        <ul v-if="chosen.length" class="chip-list video-chosen" aria-label="Chosen filters">
            <li v-for="filter in chosen" :key="filter.label">
                <UiChip :to="filter.to" active :aria-label="`Remove ${filter.label}`" aria-current="false">
                    {{ filter.label }} <X :size="14" aria-hidden="true" />
                </UiChip>
            </li>
            <li v-if="chosen.length > 1"><UiButton :to="javsPath(sort.value)" variant="ghost" size="sm">Clear all</UiButton></li>
        </ul>

        <VideoGrid
            :items="list.Javs"
            :empty-title="chosen.length ? 'No videos match these filters' : undefined"
            :empty-description="chosen.length ? 'Remove one of them to see more.' : undefined"
        >
            <template v-if="chosen.length" #empty-action>
                <UiButton :to="javsPath(sort.value)" variant="primary">Clear filters</UiButton>
            </template>
        </VideoGrid>

        <UiPagination :page="page" :last-page="list.lastPage" :to="(p) => javsPath(sort.value, p, filters)" />
    </div>
</template>

<script setup>
import { ArrowUpDown, CalendarDays, Tags, UserRound, X } from '@lucide/vue';

// `value` is the ?sort= of the address; the rest is what the API expects.
const SORTS = [
    { value: 'latest', label: 'Latest added', order: 'id', order2: 'desc' },
    { value: 'release', label: 'Release date', order: 'release_date', order2: 'desc' },
    { value: 'code', label: 'Code', order: 'code', order2: 'asc' },
];

const route = useRoute();
const sort = computed(() => queryOption(SORTS, route.query.sort));
const page = computed(() => Math.max(1, parseInt(queryText(route.query.page), 10) || 1));

// All together: the videos in every category chosen, with that idol and of that year.
const MAX_CATEGORIES = 5; // the API takes no more
const filters = computed(() => ({
    category: queryTexts(route.query.category).slice(0, MAX_CATEGORIES),
    idol: queryText(route.query.idol),
    year: queryText(route.query.year).match(/^\d{4}$/)?.[0] ?? '',
}));
const show = (changes) => navigateTo(javsPath(sort.value.value, 1, { ...filters.value, ...changes }));
const addCategory = (name) => name && show({ category: [...filters.value.category, name] });

const list = await useListFetch('/javs/getjavbypage', () => ({
    page: page.value,
    order: sort.value.order,
    order2: sort.value.order2,
    ...filters.value,
}));

// Each option with the videos it would leave. The one chosen is always there, even with none.
const withCount = (name, quantity) => ({ value: String(name), label: `${name} (${quantity})` });
function choices(all, options, current) {
    const known = !current || options.some(({ value }) => value === current);
    return [{ value: '', label: all }, ...(known ? [] : [withCount(current, 0)]), ...options];
}
const categoryOptions = computed(() => (filters.value.category.length < MAX_CATEGORIES
    ? choices('Add a category', list.value.Categories.map(({ name, quantity }) => withCount(name, quantity)))
    : []));
const idolOptions = computed(() => choices('All idols', list.value.Idols.map(({ name, quantity }) => withCount(name, quantity)), filters.value.idol));
const yearOptions = computed(() => choices('All years', list.value.Years.map(({ year, quantity }) => withCount(year, quantity)), filters.value.year));

// What is chosen, each with the address of the list without it.
const chosen = computed(() => {
    const { category, idol, year } = filters.value;
    const without = (changes) => javsPath(sort.value.value, 1, { ...filters.value, ...changes });
    return [
        ...category.map((name) => ({ label: name, to: without({ category: category.filter((other) => other !== name) }) })),
        idol && { label: idol, to: without({ idol: '' }) },
        year && { label: year, to: without({ year: '' }) },
    ].filter(Boolean);
});

// By a former name, or written in another case: to the address with the names of now.
const { categories, idol } = list.value.Filters;
if (idol !== filters.value.idol || categories.join('\n') !== filters.value.category.join('\n')) {
    await navigateTo(javsPath(sort.value.value, page.value, { ...filters.value, category: categories, idol }), { redirectCode: 301, replace: true });
}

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
    // Orders and filters repeat the videos of the page without them.
    index: sort.value === SORTS[0] && !chosen.value.length && list.value.Javs.length > 0,
}));
</script>

<style scoped lang="scss">
.video-filters {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-2);
    margin-bottom: var(--space-6);

    > :first-child:nth-last-child(3) {
        grid-column: 1 / -1;
    }

    @media (min-width: 576px) {
        display: flex;

        > * {
            max-width: 240px;
        }
    }
}

.video-chosen {
    align-items: center;
    margin: calc(var(--space-2) * -1) 0 var(--space-6);
}
</style>
