import type { MaybeRefOrGetter } from 'vue';

/**
 * Loads a list that changes with the page's query (order, filters) without leaving the page.
 * The previous list stays on screen until the new one arrives. Errors show the error page.
 */
export async function useListFetch(endpoint: string, query: MaybeRefOrGetter<Record<string, string | number | string[]>>) {
    const list = shallowRef<any>(null);
    const loading = useLoadingIndicator();
    const request = useFetch<{ Response: any }>(useRuntimeConfig().public.apiBase + endpoint, {
        query: computed(() => toValue(query)),
    });

    // Registered before the await: afterwards there is no component to stop them with.
    watch(request.data, (data) => {
        if (data?.Response) list.value = data.Response;
    });
    watch(request.status, (status) => {
        if (!list.value) return; // first load: the page change has its own indicator
        if (status === 'pending') loading.start();
        else loading.finish();
        if (status === 'error') showError(loadFailedError());
    });

    await request;

    if (request.error.value) throw loadFailedError();
    if (!request.data.value?.Response) throw deadEndError();
    list.value = request.data.value.Response;
    return list;
}
