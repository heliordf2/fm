import { readdir, readFile, stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
import process from 'node:process'
import { CURIOSITIES, curiosityPath } from '../src/data/curiosities.js'
import { getAllRadios } from '../src/data/radioRepository.js'
import { getEditorialProfile } from '../src/data/editorialProfiles.js'
import { HOME_EDITORIAL_TITLE } from '../src/data/homeEditorial.js'
import { homeFaqItems } from '../src/data/homeFaq.js'
import { GUIDE_ARTICLES } from '../src/data/guides.js'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const site = 'https://radiofmonline.com.br'
const config = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'))
const redirects = new Map(config.redirects.map((item) => [item.source, item.destination]))
const errors = []
const pages = new Map()
async function visit(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const target = path.join(directory, entry.name)
    if (entry.isDirectory()) await visit(target)
    else if (entry.name.endsWith('.html')) {
      const relative = path.relative(dist, target).replaceAll('\\', '/')
      const route = `/${relative}`.replace(/index\.html$/, '').replace(/\/$/, '') || '/'
      pages.set(route, await readFile(target, 'utf8'))
    }
  }
}
await visit(dist)
assert.ok(pages.size > 0, 'Execute npm run build antes da auditoria')
const homeHtml = pages.get('/') || ''
if (!homeHtml.includes(HOME_EDITORIAL_TITLE)) errors.push('Home: bloco editorial ausente do HTML pré-renderizado')
if (!homeHtml.includes('Uma estimativa simples é multiplicar os kbps por 0,45')) errors.push('Home: estimativa de consumo ausente do HTML pré-renderizado')
const newsHtml = pages.get('/novidades') || ''
if (!newsHtml.includes('<details class="news-archive"><summary>Consultar arquivo de ranking')) errors.push('Novidades: arquivo de ranking não está recolhido por padrão')
if (newsHtml.indexOf('Matérias e contexto') > newsHtml.indexOf('news-archive')) errors.push('Novidades: arquivo de ranking aparece antes das matérias recentes')
const contactHtml = pages.get('/contato') || ''
if (!contactHtml.includes('Cadastrar ou atualizar emissora') || !contactHtml.includes('heliordf@hotmail.com')) errors.push('Contato: canal de cadastro de emissoras ou e-mail ausente')
if (!contactHtml.includes('stream publicado oficialmente')) errors.push('Contato: instruções de cadastro de stream oficial ausentes')
for (const item of homeFaqItems) {
  if (!homeHtml.includes(item.q) || !homeHtml.includes(item.a)) errors.push(`Home: FAQ ausente do HTML pré-renderizado (${item.q})`)
}
for (const path of ['/genero/mpb', '/genero/esportes']) {
  if (!pages.has(path)) errors.push(`Gênero: página pré-renderizada ausente ${path}`)
}
const streamingGuidePath = '/guia/streaming-radio-aac-mp3-hls-dados-moveis'
const streamingGuideHtml = pages.get(streamingGuidePath) || ''
const streamingGuide = GUIDE_ARTICLES[streamingGuidePath]
if (!streamingGuideHtml.includes(streamingGuide.title)) errors.push(`${streamingGuidePath}: artigo ausente do HTML pré-renderizado`)
for (const source of streamingGuide.sources) if (!streamingGuideHtml.includes(source.url)) errors.push(`${streamingGuidePath}: fonte ausente do HTML`)
for (const title of streamingGuide.nextTitles) if (!streamingGuideHtml.includes(title)) errors.push(`${streamingGuidePath}: título da série ausente do HTML`)
for (const radio of getAllRadios()) {
  const route = `/${radio.path}`
  const html = pages.get(route)
  if (!html) errors.push(`Catálogo: página individual de rádio ausente ${route}`)
  else {
    const expectedRobots = getEditorialProfile(radio.id) ? 'index,follow' : 'noindex,follow'
    if (!html.includes(`<meta name="robots" content="${expectedRobots}"`)) errors.push(`${route}: robots incompatível com o estado editorial da ficha`)
    if (html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js')) errors.push(`${route}: publicidade não habilitada para fichas de rádio`)
    if (redirects.has(route)) errors.push(`${route}: ficha própria não deve redirecionar para a página inicial`)
    if (getEditorialProfile(radio.id)) {
      if (radio.websiteUrl && !html.includes(radio.websiteUrl)) errors.push(`${route}: link oficial ausente da ficha`)
      if (!html.includes('Sem som ou encontrou um dado incorreto? Relate um problema')) errors.push(`${route}: link de relato de falha ausente`)
      if (!html.includes('Rádios relacionadas')) errors.push(`${route}: seção de rádios relacionadas ausente`)
    }
  }
}
const adsTxt = await readFile(path.join(dist, 'ads.txt'), 'utf8')
const { ADSENSE_CLIENT } = await import('../src/config/adsense.js')
if (!adsTxt.split(/\r?\n/).some((line) => line.trim() === `google.com, ${ADSENSE_CLIENT.replace('ca-', '')}, DIRECT, f08c47fec0942fa0`)) errors.push('ads.txt: conta AdSense ausente ou divergente')
const missingLinks = new Set()
for (const [route, html] of pages) {
  // Arquivo de prova de propriedade, não uma página editorial. Seu conteúdo é prescrito pelo provedor.
  if (/^\/yandex_[a-f0-9]+\.html$/.test(route)) continue
  const check = (condition, message) => { if (!condition) errors.push(`${route}: ${message}`) }
  check((html.match(/<h1(?:\s|>)/g) || []).length === 1, 'esperado um h1')
  check(/<title>[^<]+<\/title>/.test(html), 'título ausente')
  check(/<meta name="description" content="[^"]+"/.test(html), 'descrição ausente')
  check(/<link rel="canonical" href="https:\/\/radiofmonline.com.br\//.test(html), 'canonical ausente ou host incorreto')
  for (const match of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    try { JSON.parse(match[1]) } catch { errors.push(`${route}: JSON-LD inválido`) }
  }
  if (/content="noindex/.test(html)) check(!html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'), 'AdSense em página noindex')
  for (const [, href] of html.matchAll(/href="(\/[^"#]*)"/g)) {
    if (href.startsWith('//')) continue
    if (/^\/?\?radio=/.test(href) || href.startsWith('/?radio=')) {
      const radioPath = decodeURIComponent(new URL(href, site).searchParams.get('radio') || '')
      if (!getAllRadios().some((radio) => radio.path === radioPath)) missingLinks.add(`${route} → ${href}`)
      continue
    }
    const target = decodeURI((redirects.get(href) || href).split('?')[0]).replace(/\/$/, '') || '/'
    if (pages.has(target)) continue
    try { await stat(path.join(dist, target)) } catch { missingLinks.add(`${route} → ${target}`) }
  }
}
const sitemap = await readFile(path.join(dist, 'sitemap.xml'), 'utf8')
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
for (const url of urls) {
  const route = url.replace(site, '')
  const html = pages.get(route)
  if (!html) errors.push(`Sitemap: página ausente ${route}`)
  else if (/content="noindex/.test(html)) errors.push(`Sitemap: página noindex ${route}`)
}
const decode = (value) => value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>')
for (const article of CURIOSITIES) {
  const route = curiosityPath(article)
  const html = pages.get(route) || ''
  const decoded = decode(html)
  for (const section of article.sections) {
    for (const paragraph of section.paragraphs) if (!decoded.includes(paragraph)) errors.push(`${route}: parágrafo ausente do HTML`)
    if (section.orderedItems) {
      const list = [...decoded.matchAll(/<ol>(.*?)<\/ol>/gs)].flatMap((match) => [...match[1].matchAll(/<li>(.*?)<\/li>/gs)].map((item) => item[1]))
      try { assert.deepEqual(list, section.orderedItems) } catch { errors.push(`${route}: ranking fora de ordem`) }
    }
  }
  for (const source of article.sources) if (!decoded.includes(source.url)) errors.push(`${route}: fonte ausente`)
  if (!urls.includes(`${site}${route}`)) errors.push(`${route}: ausente do sitemap`)
  if (!html.includes(`href="${site}${route}"`)) errors.push(`${route}: canonical incorreto`)
}
errors.push(...[...missingLinks].map((item) => `Link local sem destino: ${item}`))
console.log(JSON.stringify({ htmlPages: pages.size, sitemapUrls: urls.length, noindexPages: [...pages.values()].filter((html) => /content="noindex/.test(html)).length, curiosityArticles: CURIOSITIES.length, errors }, null, 2))
if (errors.length) process.exitCode = 1
