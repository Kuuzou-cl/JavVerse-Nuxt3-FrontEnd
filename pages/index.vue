<template>
  <div class="page">
    <h1 class="visually-hidden">JavVerse</h1>

    <section class="page-section" aria-labelledby="home-newest">
      <UiCarousel v-if="newestJavs.length" id="home-newest" :items="newestJavs" title="Newest JAV" :to="javsPath('release')" link-label="View more">
        <template #default="{ item, index }"><CardJav :data="item" :eager="index < 2" /></template>
      </UiCarousel>
      <template v-else>
        <UiSectionHeader id="home-newest" title="Newest JAV" :to="javsPath('release')" link-label="View more" />
        <UiEmptyState title="No videos yet" description="Check back soon: new videos are added every day." />
      </template>
    </section>

    <section v-if="continueWatching.length" class="page-section" aria-labelledby="home-continue">
      <UiCarousel id="home-continue" :items="continueWatching" title="Continue watching" to="/history/1" link-label="History" compact>
        <template #default="{ item }"><CardScene :data="item" /></template>
      </UiCarousel>
    </section>

    <AdSlot v-if="isMobile && AD_ZONES.homeTopMobile" :zone="AD_ZONES.homeTopMobile" :width="300" :height="50" />
    <AdSlot v-if="isDesktop && AD_ZONES.homeTopDesktop" :zone="AD_ZONES.homeTopDesktop" :width="728" :height="90" />

    <section v-if="recommendedJavs.length" class="page-section" aria-labelledby="home-recommended">
      <UiCarousel id="home-recommended" :items="recommendedJavs" title="Recommended for you" compact>
        <template #default="{ item }"><CardScene :data="item" /></template>
      </UiCarousel>
    </section>

    <section v-if="hotCategories.length" class="page-section home-categories" aria-labelledby="home-categories">
      <UiSectionHeader id="home-categories" title="Hot categories" to="/categories" link-label="All categories" />
      <ul class="chip-list">
        <li v-for="category in hotCategories" :key="category.id">
          <UiChip :to="categoryPath(category.name)">{{ category.name }}</UiChip>
        </li>
      </ul>
    </section>

    <section v-if="latestHomeJavs.length" class="page-section home-latest" aria-labelledby="home-latest">
      <UiSectionHeader id="home-latest" title="Latest videos added" :to="javsPath()" link-label="View more" />
      <VideoGrid :items="latestHomeJavs" :eager-count="0" :heading-level="3" />
    </section>

    <AdSlot v-if="isMobile && AD_ZONES.homeBottomMobile" :zone="AD_ZONES.homeBottomMobile" :width="300" :height="50" />
    <!-- Only in windows where its 900px fit (see the styles). -->
    <AdSlot v-if="isDesktop && AD_ZONES.homeBottomDesktop" class="home-ad-wide" :zone="AD_ZONES.homeBottomDesktop" media="(min-width: 992px)" :width="900" :height="250" />

    <section v-if="randomIdols.length" class="page-section" aria-labelledby="home-idols">
      <UiSectionHeader id="home-idols" title="Hot Idols" to="/av-idol/1" link-label="All idols" />
      <ul class="portrait-grid portrait-grid--short">
        <li v-for="idol in randomIdols" :key="idol.id">
          <CardIdol :data="idol" />
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup>

const { isDesktop, isMobile } = useDevice();

const runtimeConfig = useRuntimeConfig();
const api = runtimeConfig.public.apiBase;

// "Newest JAV": the last ones by release date, whenever they were added.
const NEWEST_TOTAL = 8;
// "Latest videos added": the last ones added, also if they are in the carousel.
// 15 fill three rows of 5 columns; with fewer columns only 12 show (see the styles).
const LATEST_TOTAL = 15;
const CONTINUE_TOTAL = 10;
// "Recommended for you": what the widest window shows in its one row.
const RECOMMENDED_TOTAL = 5;
// "Hot categories": as many as fit in one row; narrower windows show fewer (see the styles).
const HOT_CATEGORIES_TOTAL = 16;

const { data: getnewestJavs } = await useFetch(api + '/javs/getlatest?limit=' + NEWEST_TOTAL);
const { data: getCategories } = await useFetch(api + '/categories/getHotCategories?limit=' + HOT_CATEGORIES_TOTAL);
const { data: getJavs } = await useFetch(api + '/javs/getlatest?limit=' + LATEST_TOTAL + '&order=id');
const { data: getIdols } = await useFetch(api + '/idols/getrandombylimit?limit=' + 8);

// Videos started and not finished. Optional: if it fails, the page simply goes without this section.
const unfinishedIds = useWatchProgress().unfinished().slice(0, CONTINUE_TOTAL);
const { data: getUnfinished } = await useFetch(api + '/javs/historyJav', {
  method: 'POST',
  body: { history: unfinishedIds, page: 1 },
  immediate: unfinishedIds.length > 0,
});
const continueWatching = getUnfinished.value?.Response?.Javs ?? [];

// By what was watched on this device; without history there is nothing to go by.
const historyIds = useHistory().recent();
const { data: getRecommended } = await useFetch(api + '/javs/getrecommended', {
  method: 'POST',
  body: { history: historyIds, limit: RECOMMENDED_TOTAL },
  immediate: historyIds.length > 0,
});
const recommendedJavs = getRecommended.value?.Response ?? [];

if (!getnewestJavs.value && !getJavs.value && !getCategories.value) {
  throw loadFailedError();
}

usePageSeo({
  title: 'JavVerse | Japanese Adult Videos for Free',
  description: 'Stream Japanese adult videos free on JavVerse: new JAV every day, by idol, category or code.',
  path: '/',
});

const newestJavs = getnewestJavs.value?.Response ?? [];
const latestHomeJavs = getJavs.value?.Response ?? [];
let hotCategories = getCategories.value?.Response ?? [];
let randomIdols = getIdols.value?.Response ?? [];
</script>

<style scoped lang="scss">
// Opposite of the `media` of the ad, which keeps it from loading while it is hidden.
@media (max-width: 991.98px) {
  .page .home-ad-wide {
    display: none;
  }
}

.home-categories,
.home-latest {
  container-type: inline-size;
}

// "Hot categories" in one row: each chip takes about 92px with its gap. Phones show 6, in two rows.
@container (max-width: 1519.98px) {
  .home-categories .chip-list > :nth-child(n + 15) {
    display: none;
  }
}

@container (max-width: 1329.98px) {
  .home-categories .chip-list > :nth-child(n + 13) {
    display: none;
  }
}

@container (max-width: 1159.98px) {
  .home-categories .chip-list > :nth-child(n + 11) {
    display: none;
  }
}

@container (max-width: 939.98px) {
  .home-categories .chip-list > :nth-child(n + 9) {
    display: none;
  }
}

@container (max-width: 739.98px) {
  .home-categories .chip-list > :nth-child(n + 7) {
    display: none;
  }
}

// .media-grid has 5 columns from this width (5 cards of 260px and 4 gaps of 16px). With 1 to 4
// columns, 12 videos fill every row.
@container (max-width: 1363.98px) {
  .home-latest :deep(.media-grid > :nth-child(n + 13)) {
    display: none;
  }
}
</style>
