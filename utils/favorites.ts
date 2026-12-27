// Ids of the favorite videos as kept in the `favorites` cookie: joined with "_", the last added
// at the end. Limited because all the cookies travel with every request.
export const MAX_FAVORITES = 300;

export function parseFavorites(value: unknown): number[] {
    if (typeof value !== 'string') return [];
    const ids = value.split('_').filter((id) => /^\d{1,10}$/.test(id)).map(Number);
    return [...new Set(ids)].slice(-MAX_FAVORITES);
}

/** The cookie with the video added or, if it was there, taken out. null when none is left. */
export function toggleFavorite(value: unknown, id: number): string | null {
    const ids = parseFavorites(value);
    if (ids.includes(id)) return ids.filter((other) => other !== id).join('_') || null;
    return ids.length < MAX_FAVORITES ? [...ids, id].join('_') : ids.join('_');
}
