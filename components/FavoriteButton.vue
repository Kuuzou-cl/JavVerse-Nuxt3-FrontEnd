<template>
    <UiButton v-if="text" size="sm" :disabled="full" @click="favorites.toggle(id)">
        <template #icon="{ size }"><FavoriteIcon class="favorite-button__icon" :size="size" :filled="active" /></template>
        {{ label }}
    </UiButton>
    <UiIconButton v-else variant="overlay" size="sm" :label="label" :pressed="active" :aria-disabled="full || undefined" @click="favorites.toggle(id)">
        <template #default="{ size }"><FavoriteIcon :size="size" :filled="active" /></template>
    </UiIconButton>
</template>

<script setup>
// Adds a video to the favorites or takes it out: an icon over a cover, or a button with `text`.
const props = defineProps({
    id: { type: Number, required: true },
    code: { type: String, default: '' }, // tells the buttons of a list apart
    text: { type: Boolean, default: false },
});

const favorites = useFavorites();
const active = computed(() => favorites.has(props.id));
const full = computed(() => !active.value && favorites.full.value);
const label = computed(() => {
    if (full.value) return 'Favorites are full: remove one first';
    if (props.text) return active.value ? 'Remove from favorites' : 'Add to favorites';
    // The icon button already says whether it is pressed.
    return props.code ? `Favorite ${props.code}` : 'Favorite';
});
</script>

<style scoped lang="scss">
.favorite-button__icon {
    color: var(--color-primary-light);
}
</style>
