// Sends the lists of the visitor back as they came, for one more year (see
// plugins/keepCookies.client.ts).
const ONE_YEAR = 60 * 60 * 24 * 365;

export default defineEventHandler((event) => {
  setHeader(event, 'Cache-Control', 'no-store');
  for (const name of ['history', 'progress', 'favorites']) {
    const value = getCookie(event, name);
    // Numbers and what separates them in each list.
    if (value && value.length < 4000 && /^[\d.,_"[\]]+$/.test(value)) {
      setCookie(event, name, value, { path: '/', maxAge: ONE_YEAR, sameSite: 'lax' });
    }
  }
  return sendNoContent(event);
});
