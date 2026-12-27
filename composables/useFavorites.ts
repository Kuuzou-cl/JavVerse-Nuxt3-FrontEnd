/** Favorite videos of this device. */
export function useFavorites() {
    const { cookie, ids } = useNuxtApp().$favorites;

    return {
        has: (id: number): boolean => ids.value.has(id),
        /** Ids, the last added first. */
        recent: (): number[] => [...ids.value].reverse(),
        full: computed(() => ids.value.size >= MAX_FAVORITES),
        toggle(id: number) {
            cookie.value = toggleFavorite(cookie.value, id);
        },
    };
}
