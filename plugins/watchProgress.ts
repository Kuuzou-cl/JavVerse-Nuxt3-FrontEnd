// One `progress` cookie for the whole app (see composables/useWatchProgress.ts): every video card
// reads it. A cookie, like the history, so that the server already sends the cards with their bar.
const ONE_YEAR = 60 * 60 * 24 * 365;

export default defineNuxtPlugin(() => {
    const cookie = useCookie<string | null>('progress', { maxAge: ONE_YEAR, sameSite: 'lax' });
    const entries = computed(() => new Map(parseProgress(cookie.value).map((entry) => [entry.id, entry])));

    return { provide: { watchProgress: { cookie, entries } } };
});
