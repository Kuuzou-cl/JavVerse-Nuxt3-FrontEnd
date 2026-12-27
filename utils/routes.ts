// Links whose path carries free text. Names may have characters that break a path, such as
// the slash of "Unknown/Amateur", so they are always encoded here.
type Query = Record<string, string | number | string[] | undefined>;

/** `?a=1&b=2`, without the empty values; '' when there are none. */
function queryString(query: Query): string {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
        for (const one of Array.isArray(value) ? value : [value]) {
            if (one !== undefined && one !== '') params.append(key, String(one));
        }
    }
    const text = params.toString();
    return text && `?${text}`;
}

const path = (base: string, text: string, page: number | string, query: Query = {}) =>
    `/${base}/${encodeURIComponent(text)}/${page}${queryString(query)}`;

export const javPath = (code: string) => `/javs/jav/${encodeURIComponent(code)}`;
export const javsPath = (sort = 'latest', page: number | string = 1, filters: Query = {}) =>
    `/javs${queryString({ sort, ...filters, page: Number(page) > 1 ? page : undefined })}`;
export const idolsPath = (page: number | string = 1, query: Query = {}) => `/av-idol/${page}${queryString(query)}`;
export const idolPath = (name: string, page: number | string = 1) => path('av-idol', name, page);
export const categoryPath = (name: string, page: number | string = 1, query: Query = {}) => path('categories', name, page, query);
export const searchPath = (query: string, page: number | string = 1) => path('search', query, page);
