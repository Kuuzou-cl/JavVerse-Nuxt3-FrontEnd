<template>
    <NuxtLayout>
        <div class="page error-page">
            <UiEmptyState
                tone="error"
                :level="1"
                :title="isNotFound ? 'Page not found' : 'Something went wrong'"
                :description="description"
            >
                <template #icon="{ size }">
                    <SearchX v-if="isNotFound" :size="size" />
                    <TriangleAlert v-else :size="size" />
                </template>
                <UiButton variant="primary" @click="goHome">
                    <template #icon="{ size }"><House :size="size" /></template>
                    Go to home
                </UiButton>
                <UiButton v-if="!isNotFound" @click="retry">
                    <template #icon="{ size }"><RefreshCw :size="size" /></template>
                    Try again
                </UiButton>
            </UiEmptyState>
            <p class="error-page__code">Error {{ error?.statusCode }}</p>
        </div>
    </NuxtLayout>
</template>

<script setup>
import { House, RefreshCw, SearchX, TriangleAlert } from '@lucide/vue';

const props = defineProps({
    error: Object,
});

const isNotFound = computed(() => props.error?.statusCode == 404);
const description = computed(() => props.error?.statusMessage
    || (isNotFound.value ? 'The page you are looking for does not exist.' : 'Please try again in a moment.'));

useHead({ title: () => `${isNotFound.value ? 'Page not found' : 'Error'} | JavVerse` });

const goHome = () => clearError({ redirect: '/' });
const retry = () => reloadNuxtApp();
</script>

<style scoped lang="scss">
.error-page {
    max-width: 640px;
    padding-top: var(--space-12);
}

.error-page__code {
    margin: var(--space-4) 0 0;
    color: var(--color-text-disabled);
    font-size: var(--font-size-xs);
    text-align: center;
}
</style>
