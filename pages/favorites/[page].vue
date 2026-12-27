<template>
    <div class="page">
        <UiSectionHeader :level="1" title="Favorites" subtitle="Videos you saved on this device, last added first." />

        <!-- A video taken out stays here until the page opens again, so that it can be put back. -->
        <VideoGrid
            :items="favorites.Javs"
            empty-title="No favorites yet"
            empty-description="Save a video with the button on its cover and it appears here. Favorites are stored only on this device."
        >
            <template #icon="{ size }"><FavoriteIcon :size="size" /></template>
            <template #empty-action>
                <UiButton :to="javsPath()" variant="primary">Browse videos</UiButton>
            </template>
        </VideoGrid>

        <UiPagination :page="page" :last-page="favorites.lastPage" :to="(p) => '/favorites/' + p" />
    </div>
</template>

<script setup>
const page = Number(useRoute().params.page);

if (!Number.isInteger(page) || page < 1) {
    throw invalidParamsError();
}

const api = useRuntimeConfig().public.apiBase;

let favorites = { Javs: [], lastPage: 0 };
const ids = useFavorites().recent();

if (ids.length) {
    // The list of the history: the videos of these ids, in this order.
    const { data, error } = await useFetch(api + '/javs/historyJav', { method: 'POST', body: { history: ids, page } });

    if (error.value || !data.value?.Response) {
        throw loadFailedError();
    }

    favorites = data.value.Response;
}

// The last page emptied after taking videos out.
if (page > 1 && !favorites.Javs.length) {
    await navigateTo('/favorites/1', { replace: true });
}

usePageSeo({
    title: 'Favorites',
    description: 'The videos you saved on this device.',
    path: `/favorites/${page}`,
    index: false,
});
</script>
