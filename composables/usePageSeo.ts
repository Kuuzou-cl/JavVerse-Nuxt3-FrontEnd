import type { MaybeRefOrGetter } from 'vue';

interface PageSeo {
    title: string;
    description: string;
    path: string;                 // canonical address, already encoded
    page?: number | string;       // of a list
    index?: boolean;              // false: keep the page out of search engines
}

const SITE = 'JavVerse';

/** Title, description and canonical address of a page, for search engines and shared links. */
export function usePageSeo(seo: MaybeRefOrGetter<PageSeo>) {
    const siteUrl = useRuntimeConfig().public.siteUrl;
    const page = computed(() => {
        const { title, description, path, page = 1, index = true } = toValue(seo);
        const full = [title, Number(page) > 1 && `Page ${page}`, !title.includes(SITE) && SITE].filter(Boolean).join(' | ');
        return { title: full, description, url: siteUrl + path, index };
    });

    useSeoMeta({
        title: () => page.value.title,
        description: () => page.value.description,
        ogTitle: () => page.value.title,
        ogDescription: () => page.value.description,
        ogUrl: () => page.value.url,
        ogSiteName: SITE,
        ogType: 'website',
        robots: () => (page.value.index ? undefined : 'noindex, follow'),
    });
    useHead({
        // A page that is not to be indexed has no canonical: the two contradict each other.
        link: () => (page.value.index ? [{ rel: 'canonical', href: page.value.url }] : []),
    });
}
