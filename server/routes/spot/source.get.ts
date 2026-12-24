// Address of the ad shown before a video when an ad blocker stops Bunny's player from showing
// it (components/VideoIntro.vue). ExoClick changes the domain every 3 days and keeps the old one
// 3 more, so asking once a day is enough.
// https://docs.exoclick.com/docs/adblock-dynamic-domains-api
import { PLAYER_ZONE } from '../../../utils/adZones';

const DOMAINS_API = 'https://ads.exoclick.com/adblock-domains.php';
// In-stream zone, the same as in the player settings of the Bunny library. `idz` and not
// `idzone`: ad blockers look for the second one.
const PATH = `/v1/vast.php?idz=${PLAYER_ZONE}`;
const ONE_DAY = 24 * 60 * 60 * 1000;
const ONE_MINUTE = 60 * 1000;

let host = '';
let expires = 0;
let pending: Promise<void> | undefined;

async function refresh() {
  try {
    const response = await fetch(DOMAINS_API, { signal: AbortSignal.timeout(3000) });
    const { success, domain } = await response.json();
    if (!success || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(domain)) throw new Error('no domain');
    host = domain;
    expires = Date.now() + ONE_DAY;
  } catch {
    // The last one may still work: keep it, and ask again soon.
    expires = Date.now() + ONE_MINUTE;
  }
}

export default defineEventHandler(async (event) => {
  // Like the rest of the ads, only after the age notice.
  if (!PLAYER_ZONE || getCookie(event, 'adult') !== '1') {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' });
  }
  setHeader(event, 'Cache-Control', 'no-store');
  if (Date.now() > expires) {
    pending ??= refresh().finally(() => { pending = undefined; });
    await pending;
  }
  return host ? { url: `https://${host}${PATH}` } : sendNoContent(event);
});
