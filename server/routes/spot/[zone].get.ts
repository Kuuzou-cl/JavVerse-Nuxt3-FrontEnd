// One ad for visitors whose ad blocker stops ExoClick's own domain (components/AdSlot.vue).
// The server asks ExoClick's NeverBlock API for it, and the image and the click go through
// this site too (image.get.ts and go.get.ts).
// https://docs.exoclick.com/publishers/adblock/neverblock.md#neverblock-api
// Paths avoid words like "ad" or "banner", which ad blockers look for.
import { AD_ZONES } from '../../../utils/adZones';

const API = 'https://syndication-adblock.exoclick.com/ads-multi.php';

const ZONES = new Set(Object.values(AD_ZONES).filter(Boolean));

interface Zone {
  data?: { image?: string, url?: string };
  ext?: { optimum_image?: string };
}

const isWebUrl = (url: unknown): url is string => typeof url === 'string' && /^https?:\/\//i.test(url);

export default defineEventHandler(async (event) => {
  const zone = getRouterParam(event, 'zone') ?? '';
  // Like the rest of the ads, only after the age notice.
  if (!ZONES.has(zone) || getCookie(event, 'adult') !== '1') {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' });
  }
  setHeader(event, 'Cache-Control', 'no-store');

  // Written by nginx (deploy/nginx.conf). ExoClick needs the visitor's to count the view.
  const ip = getHeader(event, 'x-real-ip');
  if (!ip) return sendNoContent(event);

  const url = `${API}?v=1&zones[0][idzone]=${zone}&user_ip=${encodeURIComponent(ip)}`;
  const response = await fetch(url, {
    headers: {
      'X-Forwarded-For': ip,
      'Referer': `${useRuntimeConfig(event).public.siteUrl}/`,
      'User-Agent': getHeader(event, 'user-agent') ?? '',
      'Accept-Language': getHeader(event, 'accept-language') ?? '',
    },
    signal: AbortSignal.timeout(3000),
  }).then((r) => (r.ok ? r.json() : null)).catch(() => null);

  // `false` instead of a zone, or a text with the error, when there is no ad.
  const found = response?.zones?.[0] as Zone | false | undefined;
  const link = found ? found.data?.url : undefined;
  // The lighter version, except when it is a video.
  const light = found ? found.ext?.optimum_image : undefined;
  const image = isWebUrl(light) && /\.webp$/i.test(light) ? light : found ? found.data?.image : undefined;
  if (!isWebUrl(link) || !isWebUrl(image)) return sendNoContent(event);

  return {
    href: `/spot/go?t=${signSpotUrl(event, 'link', link)}`,
    image: `/spot/image?t=${signSpotUrl(event, 'image', image)}`,
  };
});
