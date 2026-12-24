<template>
    <div class="page">
        <UiSectionHeader :level="1" title="AV Idols" :subtitle="subtitle">
            <template #actions>
                <UiSelect :model-value="sort" label="Order by" :options="SORTS" @update:model-value="(value) => show(value, search)">
                    <template #icon="{ size }"><ArrowUpDown :size="size" /></template>
                </UiSelect>
            </template>
        </UiSectionHeader>

        <form class="idol-search" role="search" @submit.prevent="show(sort, typed.trim())">
            <UiInput v-model="typed" label="Search idols by name" hide-label type="search" placeholder="Search idols by name" autocomplete="off" enterkeyhint="search">
                <template #icon="{ size }"><Search :size="size" /></template>
            </UiInput>
            <UiButton type="submit">Search</UiButton>
        </form>

        <ul v-if="idolsbypage.Idols?.length" class="portrait-grid">
            <li v-for="idol in idolsbypage.Idols" :key="idol.id">
                <CardIdol :data="idol" />
            </li>
        </ul>
        <UiEmptyState v-else-if="search" title="No matching idols" :description="`No idol is called “${search}”.`">
            <template #icon="{ size }"><UserRound :size="size" /></template>
            <UiButton @click="show(sort, '')">Show all idols</UiButton>
        </UiEmptyState>
        <UiEmptyState v-else title="No idols yet" description="Idols appear here once their videos are published.">
            <template #icon="{ size }"><UserRound :size="size" /></template>
        </UiEmptyState>

        <UiPagination :page="page" :last-page="idolsbypage.lastPage" :to="(p) => idolsPath(p, listQuery(sort, search))" />
    </div>
</template>

<script setup>
import { ArrowUpDown, Search, UserRound } from '@lucide/vue';

const route = useRoute();
let page = route.params.page;

if (isNaN(page)) {
    throw invalidParamsError();
}

if (page == null || page == "" || page < 1) {
    page = 1;
}

const SORTS = [
    { value: 'name', label: 'Name' },
    { value: 'videos', label: 'Most videos' },
];

const sort = computed(() => queryOption(SORTS, route.query.sort).value);
const search = computed(() => queryText(route.query.q));
const typed = ref(search.value);
watch(search, (value) => { typed.value = value; });

// The default order stays out of the address.
const listQuery = (sort, q) => ({ sort: sort === SORTS[0].value ? undefined : sort, q });
const show = (sort, q) => navigateTo(idolsPath(1, listQuery(sort, q)));

const idolsbypage = await useListFetch('/idols/getidolbypage', () => ({ page, sort: sort.value, q: search.value }));

const subtitle = computed(() => {
    const { total, lastPage } = idolsbypage.value;
    return [`${total} ${total === 1 ? 'idol' : 'idols'}`, lastPage > 1 && `Page ${page} of ${lastPage}`].filter(Boolean).join(' · ');
});

usePageSeo(() => ({
    title: 'AV idols and JAV actresses',
    description: 'Find your favourite Japanese AV idol and watch all her videos free on JavVerse.',
    path: idolsPath(page),
    page,
    index: sort.value === SORTS[0].value && !search.value && idolsbypage.value.Idols.length > 0,
}));
</script>

<style scoped lang="scss">
.idol-search {
    display: flex;
    gap: var(--space-2);
    max-width: 420px;
    margin-bottom: var(--space-6);

    .ui-field {
        flex: 1;
    }
}
</style>
