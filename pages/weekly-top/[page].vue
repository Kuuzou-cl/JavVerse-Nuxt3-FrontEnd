<template>
    <div class="page">
        <UiSectionHeader :level="1" title="Weekly top" subtitle="The most watched videos of the last 7 days." />

        <VideoGrid
            :items="javbypage.Javs"
            empty-title="No views in the last 7 days"
            empty-description="The ranking fills up as videos are watched. Browse the latest videos meanwhile."
        >
            <template #icon="{ size }"><Flame :size="size" /></template>
            <template #empty-action>
                <UiButton :to="javsPath()" variant="primary">Browse videos</UiButton>
            </template>
        </VideoGrid>

        <UiPagination :page="page" :last-page="javbypage.lastPage" :to="(p) => '/weekly-top/' + p" />
    </div>
</template>

<script setup>
import { Flame } from '@lucide/vue';

const route = useRoute();

let page = route.params.page;

if (isNaN(page)) {
    throw invalidParamsError();
}

if (page == null || page == "" || page < 1) {
    page = 1;
}

const runtimeConfig = useRuntimeConfig();
const api = runtimeConfig.public.apiBase;

const { data: getJavs, error } = await useFetch(api + '/javs/getjavbyviews?page=' + page);

if (error.value) {
    throw loadFailedError();
}

if (getJavs.value.Response == null) {
    throw deadEndError();
}

const javbypage = getJavs.value.Response;

usePageSeo({
    title: 'Weekly top: most watched JAV',
    description: 'The most watched Japanese adult videos on JavVerse in the last 7 days, streaming free.',
    path: `/weekly-top/${page}`,
    page,
    index: javbypage.Javs.length > 0,
});
</script>
