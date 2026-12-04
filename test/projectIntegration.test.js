import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { getAllRadios, getRadioBySlug } from '../src/data/radioRepository.js'

test('unknown radio slug does not resolve', () => {
  assert.equal(getRadioBySlug('radio-que-nao-existe'), undefined)
})

test('root and direct SEO pages mount without /home routing', async () => {
  const main = await readFile(new URL('../src/main.jsx', import.meta.url), 'utf8')
  assert.match(main, /<App/)
  assert.match(main, /<DirectPage/)
  assert.doesNotMatch(main, /HomeApp|\/home\//)
  assert.doesNotMatch(main, /location\.(replace|assign)/)
})

test('sitemap exposes direct radio and guide pages without /home', async () => {
  const sitemap = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8')
  assert.match(sitemap, /https:\/\/radiofmonline\.com\.br\//)
  assert.match(sitemap, /\/sao-paulo\/jovem-pan-fm/)
  assert.match(sitemap, /\/sao-paulo\/sao-paulo/)
  assert.match(sitemap, /\/rio-de-janeiro\/rio-de-janeiro/)
  assert.match(sitemap, /\/genero\/noticias/)
  assert.match(sitemap, /\/guia\/como-ouvir-radio-online/)
  assert.doesNotMatch(sitemap, /\/home(?:\/|<)/)
})

test('robots permits the principal route and references the sitemap', async () => {
  const robots = await readFile(new URL('../public/robots.txt', import.meta.url), 'utf8')
  assert.match(robots, /Allow: \//)
  assert.doesNotMatch(robots, /\/home/)
  assert.match(robots, /Sitemap: https:\/\/radiofmonline\.com\.br\/sitemap\.xml/)
})

test('favicon is declared on the home page and remains crawlable', async () => {
  const home = await readFile(new URL('../index.html', import.meta.url), 'utf8')
  const favicon = await readFile(new URL('../public/fm-online.svg', import.meta.url), 'utf8')
  const robots = await readFile(new URL('../public/robots.txt', import.meta.url), 'utf8')
  assert.match(home, /<link rel="icon"[^>]+sizes="any"[^>]+href="\/fm-online\.svg\?v=3"/)
  assert.match(favicon, /viewBox="150 148 724 724"/)
  assert.doesNotMatch(robots, /Disallow:\s*\/fm-online\.svg/)
})

test('sitemap uses the canonical hostname without artificial modification dates', async () => {
  const sitemap = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8')
  assert.doesNotMatch(sitemap, /www\.radiofmonline\.com\.br/)
  assert.doesNotMatch(sitemap, /<(lastmod|changefreq|priority)>/)
})

test('Jovem Pan direct route is generated with canonical content', async () => {
  const prerender = await readFile(new URL('../scripts/prerender-seo.mjs', import.meta.url), 'utf8')
  assert.match(prerender, /\/\$\{radio\.path\}/)
  assert.match(prerender, /RadioStation/)
  assert.equal(getRadioBySlug('jovem-pan-fm-sao-paulo')?.name, 'Jovem Pan FM')
})

test('arquivos que geram textos públicos usam UTF-8 sem sequências de mojibake', async () => {
  const files = ['../scripts/prerender-seo.mjs', '../src/hooks/useAudioPlayer.js', '../public/privacy-policy.html', '../README.md']
  const mojibake = /(?:\u00c3[\u0080-\u00ff]|\u00c2[\u0080-\u00ff]|\u00e2\u20ac[\u0080-\u00ff]|\ufffd)/u
  for (const file of files) {
    const bytes = await readFile(new URL(file, import.meta.url))
    const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    assert.doesNotMatch(text, mojibake, `${file} contém texto corrompido`)
  }
})

test('registro administrativo cobre todos os streams e não presume autorização', async () => {
  const registry = JSON.parse(await readFile(new URL('../admin/stream-rights.json', import.meta.url), 'utf8'))
  const byId = new Map(registry.records.map((record) => [record.radioId, record]))
  const radios = getAllRadios()
  assert.equal(registry.records.length, radios.length)
  assert.equal(byId.size, radios.length)
  for (const radio of radios) assert.equal(byId.get(radio.id)?.catalogStreamUrl, radio.streamUrl)
  assert.ok(registry.records.every((record) => record.authorizationStatus !== 'authorized'))
  assert.ok(registry.records.every((record) => record.catalogStreamUrl.startsWith('https://')))
  assert.equal(byId.get('soma-groove').authorizationStatus, 'restricted_by_published_terms')
  assert.equal(byId.get('fip-radio').authorizationStatus, 'permission_required')
  assert.equal(byId.get('france-inter').authorizationStatus, 'permission_required')
})
