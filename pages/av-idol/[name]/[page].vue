<template>
    <div class="page">
        <header class="idol-header">
            <MediaThumb class="idol-header__photo" :src="javsbyidol.Idol.poster" alt="" ratio="portrait" :label="initials" eager />
            <div class="idol-header__text">
                <p class="idol-header__eyebrow">AV Idol</p>
                <h1 class="idol-header__name">{{ javsbyidol.Idol.name }}</h1>
                <p class="idol-header__count">{{ videoCount(javsbyidol.total) }}</p>
                <ul v-if="javsbyidol.Categories.length" class="chip-list idol-header__categories" aria-label="Most frequent categories">
                    <li v-for="category in javsbyidol.Categories" :key="category.id">
                        <UiChip size="sm" :to="categoryPath(category.name, 1, { idol: javsbyidol.Idol.name })">
                            {{ category.name }} <span class="idol-header__category-count">{{ category.countJav }}<span class="visually-hidden">{{ category.countJav === 1 ? ' video' : ' videos' }}</span></span>
                        </UiChip>
                    </li>
                </ul>
            </div>
        </header>

        <VideoGrid :items="javsbyidol.Javs" empty-title="No videos for this idol yet">
            <template #empty-action>
                <UiButton to="/av-idol/1" variant="primary">Browse idols</UiButton>
            </template>
        </VideoGrid>

        <UiPagination :page="page" :last-page="javsbyidol.lastPage" :to="(p) => idolPath(javsbyidol.Idol.name, p)" />

        <section v-if="javsbyidol.Related.length" class="page-section idol-related" aria-labelledby="related-idols">
            <UiSectionHeader id="related-idols" title="Related idols" to="/av-idol/1" link-label="All idols" />
            <ul class="portrait-grid portrait-grid--short">
                <li v-for="idol in javsbyidol.Related" :key="idol.id"><CardIdol :data="idol" /></li>
            </ul>
        </section>
    </div>
</template>

<script setup>
const route = useRoute();
let name = route.params.name;
let page = route.params.page;

const runtimeConfig = useRuntimeConfig();
const api = runtimeConfig.public.apiBase;

if (isNaN(page) || !name || name.trim().length === 0) {
    throw invalidParamsError();
}

if (page == null || page == "" || page < 1) {
    page = 1;
}

const { data: getIdol, error } = await useFetch(api + '/idols/getjavbyidol?page=' + page + '&name=' + encodeURIComponent(name));

if (error.value) {
    throw loadFailedError();
}

let javsbyidol = getIdol.value.Response;

// An unknown idol comes back as `Idol: []` (no name). She may be there as "Surname Given".
const swapped = swappedName(name);
if (!javsbyidol?.Idol?.name && swapped) {
    const found = await $fetch(api + '/idols/getjavbyidol', { query: { page, name: swapped } }).catch(() => {
        throw loadFailedError();
    });
    javsbyidol = found.Response;
}

if (!javsbyidol?.Idol?.name) {
    throw deadEndError();
}

// Renamed since, or asked for as "Given Surname": to her address of now.
if (javsbyidol.Idol.name !== name) {
    await navigateTo(idolPath(javsbyidol.Idol.name, page), { redirectCode: 301, replace: true });
}

const initials = (javsbyidol.Idol.name || '').split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase();

// Many people search for her as "Given Surname".
const westernName = swappedName(javsbyidol.Idol.name);
const bothNames = javsbyidol.Idol.name + (westernName && ` (${westernName})`);

usePageSeo({
    title: `${bothNames} JAV videos`,
    description: [
        `Watch ${videoCount(javsbyidol.total)} of ${bothNames} free on JavVerse.`,
        javsbyidol.Categories.length && `Categories: ${javsbyidol.Categories.slice(0, 5).map((category) => category.name).join(', ')}.`,
    ].filter(Boolean).join(' '),
    path: idolPath(javsbyidol.Idol.name, page),
    page,
    index: javsbyidol.Javs.length > 0,
});
</script>

<style scoped lang="scss">
.idol-header {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    margin-bottom: var(--space-8);
}

.idol-header__photo {
    flex: 0 0 88px;

    @media (min-width: 768px) {
        flex-basis: 120px;
    }
}

.idol-header__eyebrow {
    margin: 0 0 var(--space-1);
    color: var(--color-primary-light);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
    letter-spacing: 0.06em;
    text-transform: uppercase;
}

.idol-header__text {
    min-width: 0;
}

.idol-header__name {
    margin: 0;
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-semibold);
}

.idol-header__count {
    margin: var(--space-1) 0 0;
    color: var(--color-text-secondary);
}

.idol-header__categories {
    margin-top: var(--space-3);
}

.idol-header__category-count {
    color: var(--color-text);
    font-variant-numeric: tabular-nums;
}

.idol-related {
    margin-top: var(--space-10);
}
</style>
