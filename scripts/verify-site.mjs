// Contrôle de recette : en-têtes de sécurité et rendu de l'accueil et de la page contact.
// Usage : BASE_URL=http://127.0.0.1:3000 node scripts/verify-site.mjs
// Le formulaire de contact est seulement inspecté, jamais soumis.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const base = process.env.BASE_URL || 'http://127.0.0.1:3000'
const pages = ['/', '/contact']
const expected = {
  'strict-transport-security': /max-age=\d+/,
  'x-content-type-options': /^nosniff$/,
  'x-frame-options': /^DENY$/,
  'referrer-policy': /\S/,
  'permissions-policy': /camera=\(\)/,
  'content-security-policy': /script-src 'self' 'nonce-[A-Za-z0-9+/=]+'/
}

for (const path of pages) {
  const response = await fetch(base + path)
  assert.equal(response.status, 200, `${path} : code HTTP`)
  for (const [name, pattern] of Object.entries(expected)) {
    const value = response.headers.get(name)
    assert.ok(value && pattern.test(value), `${path} : en-tête ${name} absent ou invalide (${value})`)
  }
  assert.doesNotMatch(response.headers.get('content-security-policy'), /script-src[^;]*'unsafe-inline'/, `${path} : 'unsafe-inline' dans script-src`)
  console.log(`${path} : 6 en-têtes OK`)
}

const browser = await chromium.launch()
try {
  for (const width of [360, 1410]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    const problems = []
    page.on('console', message => { if (message.type() === 'error') problems.push(`console : ${message.text()}`) })
    page.on('pageerror', error => problems.push(`script : ${error.message}`))
    page.on('requestfailed', request => problems.push(`réseau : ${request.url()}`))
    page.on('request', request => { if (request.method() !== 'GET') problems.push(`requête ${request.method()} inattendue : ${request.url()}`) })
    await page.addInitScript(() => document.addEventListener('securitypolicyviolation', event => console.error(`CSP ${event.violatedDirective} ${event.blockedURI}`)))
    for (const path of pages) {
      await page.goto(base + path, { waitUntil: 'networkidle' })
      assert.equal(await page.locator('h1').count(), 1, `${path} @${width} : un seul H1`)
      assert.ok(await page.evaluate(() => Boolean(document.querySelector('#__nuxt')?.__vue_app__)), `${path} @${width} : application Nuxt non hydratée`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      assert.ok(overflow <= 0, `${path} @${width} : débordement horizontal de ${overflow} px`)
      if (path === '/contact') {
        assert.ok(await page.locator('form').isVisible(), `${path} @${width} : formulaire absent`)
        assert.ok(await page.getByRole('button', { name: /envoyer/i }).isVisible(), `${path} @${width} : bouton d'envoi absent`)
      }
      console.log(`${path} @${width}px : rendu OK`)
    }
    assert.deepEqual(problems, [], `@${width} : erreurs ou violations CSP`)
    await page.close()
  }
} finally {
  await browser.close()
}
console.log('Vérification terminée : en-têtes et rendu OK.')
