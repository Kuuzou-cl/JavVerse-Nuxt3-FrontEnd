// One `favorites` cookie for the whole app (see composables/useFavorites.ts): every video card
// reads it, and the server already sends the cards marked.
const ONE_YEAR = 60 * 60 * 24 * 365;

export default defineNuxtPlugin(() => {
    const cookie = useCookie<string | null>('favorites', {
        maxAge: ONE_YEAR,
        sameSite: 'lax',
        // As it is: by default a single id would come back as a number.
        encode: (value) => value ?? '',
        decode: (value) => value ?? null,
    });
    const ids = computed(() => new Set(parseFavorites(cookie.value)));

    return { provide: { favorites: { cookie, ids } } };
});
