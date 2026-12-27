interface VideoSchema {
    name: string;
    description: string;
    thumbnail?: string | null;
    published?: string | null;    // date of the video, as the API gives it
    video?: string | null;        // value of the `video` column
}

/**
 * Data of the video of a page, for the video results of search engines. The player of Bunny sends its
 * own, but only with the code as name and without description.
 * https://developers.google.com/search/docs/appearance/structured-data/video
 */
export function useVideoSchema({ name, description, thumbnail, published, video }: VideoSchema) {
    const embedUrl = bunnyEmbedUrl(video);
    const date = new Date(published ?? '');
    // Google rejects a video without image or date: better none than a wrong one.
    if (!embedUrl || !thumbnail || isNaN(date.getTime())) return;

    const schema = {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name,
        description,
        thumbnailUrl: [thumbnail],
        uploadDate: date.toISOString(),
        embedUrl,
        isFamilyFriendly: false,
    };
    useHead({
        // Without `<`, a title cannot close the script.
        script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(schema).replace(/</g, '\\u003c') }],
    });
}
