import { randomBytes } from 'node:crypto'

// CSP des pages HTML. Nuxt injecte deux scripts inline (importmap et
// window.__NUXT__) : ils reçoivent un nonce tiré à chaque requête, ce qui
// évite 'unsafe-inline' dans script-src. Les scripts JSON (__NUXT_DATA__,
// JSON-LD) ne sont pas exécutés et ne sont pas concernés.
const policy = nonce => [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  `script-src 'self' 'nonce-${nonce}'`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self'",
  'upgrade-insecure-requests'
].join('; ')

const addNonce = (chunk, nonce) => chunk.replace(/<script\b(?![^>]*\bnonce=)([^>]*)>/gi, `<script nonce="${nonce}"$1>`)

export default defineNitroPlugin(nitro => {
  nitro.hooks.hook('render:html', (html, { event }) => {
    const nonce = randomBytes(16).toString('base64')
    // Uniquement les zones générées par le framework, jamais le contenu des composants.
    for (const zone of ['head', 'bodyPrepend', 'bodyAppend']) html[zone] = html[zone].map(chunk => addNonce(chunk, nonce))
    html.body = html.body.map(entry => /^<script>window\.__NUXT_SITE_CONFIG__=[^<]*<\/script>$/.test(entry) ? addNonce(entry, nonce) : entry)
    setResponseHeader(event, 'Content-Security-Policy', policy(nonce))
  })
})
