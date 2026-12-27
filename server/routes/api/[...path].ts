// Pages call the API through this route (/api/...), both during SSR and from the
// browser: the API only listens on the server's loopback interface and is not reachable
// from the internet. Only the endpoints the pages use get through; a page that needs a
// new one must add it here.
const ENDPOINTS: Record<string, 'GET' | 'POST'> = {
  '/categories/getCategories': 'GET',
  '/categories/getHotCategories': 'GET',
  '/categories/getJavsByCategories': 'GET',
  '/idols/getidolbypage': 'GET',
  '/idols/getjavbyidol': 'GET',
  '/idols/getrandombylimit': 'GET',
  '/javs/addview': 'POST',
  '/javs/getjavbycode': 'GET',
  '/javs/getjavbypage': 'GET',
  '/javs/getjavbyviews': 'GET',
  '/javs/getlatest': 'GET',
  '/javs/getrecommended': 'POST',
  '/javs/getrelated': 'GET',
  '/javs/historyJav': 'POST',
  '/search/suggestions': 'GET',
  '/search/userSearch': 'GET'
}

export default defineEventHandler((event) => {
  const path = event.path.replace(/^\/api/, '')
  const pathname = path.split('?')[0] ?? ''

  if (!Object.hasOwn(ENDPOINTS, pathname) || ENDPOINTS[pathname] !== event.method) {
    throw createError({ statusCode: 404, statusMessage: 'Not Found' })
  }

  const base = useRuntimeConfig(event).apiInternalUrl.replace(/\/+$/, '')
  return proxyRequest(event, base + path)
})
