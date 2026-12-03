import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import process from 'node:process'
import { expect, test } from '@playwright/test'
import { getAllRadios } from '../src/data/radioRepository.js'

const requestedIds = new Set(
  (process.env.RADIO_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean),
)
const limit = Number.parseInt(process.env.RADIO_LIMIT || '', 10)
const playbackTimeoutMs = Number.parseInt(process.env.RADIO_PLAYBACK_TIMEOUT_MS || '8000', 10)
const errorGraceMs = Number.parseInt(process.env.RADIO_ERROR_GRACE_MS || '1500', 10)
const reportPath = resolve(process.env.RADIO_PLAYBACK_REPORT || 'test-results/radio-playback-report.json')

const activeRadios = getAllRadios().filter((radio) => radio.isAvailable !== false)
const selectedRadios = requestedIds.size
  ? activeRadios.filter((radio) => requestedIds.has(radio.id))
  : activeRadios
const radios = Number.isInteger(limit) && limit > 0 ? selectedRadios.slice(0, limit) : selectedRadios

test('reproduz cada rádio da home e detecta falhas do player', async ({ page }) => {
  test.setTimeout(Math.max(5 * 60 * 1000, radios.length * (playbackTimeoutMs + 1800) + 60000))

  expect(radios.length, 'Nenhuma rádio ativa corresponde ao filtro informado.').toBeGreaterThan(0)

  await page.addInitScript(() => {
    window.__radioPlaybackEvents = []
    const originalPlay = HTMLMediaElement.prototype.play

    HTMLMediaElement.prototype.play = function (...args) {
      if (!this.__radioPlaybackTracked) {
        this.__radioPlaybackTracked = true
        for (const type of ['playing', 'error', 'stalled']) {
          this.addEventListener(type, () => {
            window.__radioPlaybackEvents.push({
              type,
              time: Date.now(),
              source: this.currentSrc || this.src || '',
              mediaErrorCode: this.error?.code || null,
            })
          })
        }
      }

      const promise = originalPlay.apply(this, args)
      if (promise?.catch) {
        promise.catch((error) => {
          if (error?.name === 'AbortError') return
          window.__radioPlaybackEvents.push({
            type: 'play-rejected',
            time: Date.now(),
            source: this.currentSrc || this.src || '',
            errorName: error?.name || 'Error',
            message: error?.message || String(error),
          })
        })
      }
      return promise
    }
  })

  const pageErrors = []
  const networkEvents = []
  const requestOwners = new Map()
  let activeRadio = null
  page.on('pageerror', (error) => pageErrors.push(error.message))
  page.on('request', (request) => {
    if (!activeRadio) return
    let streamHost = ''
    try { streamHost = new URL(activeRadio.streamUrl).host } catch { /* invalid source is reported by the playback timeout */ }
    const streamLike = /\.(m3u8|aac|mp3|m4a|ts|m4s)(?:$|\?)/i.test(request.url()) || /\/stream(?:\/|\?|$)/i.test(request.url())
    if (request.url().includes(streamHost) || (streamLike && ['media', 'xhr', 'fetch'].includes(request.resourceType()))) {
      requestOwners.set(request.url(), activeRadio.id)
      networkEvents.push({
        radioId: activeRadio.id,
        kind: 'request-started',
        url: request.url(),
        resourceType: request.resourceType(),
      })
    }
  })
  page.on('requestfailed', (request) => {
    const radioId = requestOwners.get(request.url())
    if (radioId) {
      networkEvents.push({
        radioId,
        kind: 'request-failed',
        url: request.url(),
        resourceType: request.resourceType(),
        error: request.failure()?.errorText || 'Request failed',
      })
    }
  })
  page.on('response', (response) => {
    const radioId = requestOwners.get(response.request().url())
    if (!radioId) return
    const request = response.request()
    networkEvents.push({
      radioId,
      kind: 'response',
      url: response.url(),
      status: response.status(),
      contentType: response.headers()['content-type'] || '',
      resourceType: request.resourceType(),
    })
  })

  await page.goto('/')
  await page.getByRole('combobox', { name: 'Filtrar por estado' }).selectOption('all')
  const search = page.getByRole('searchbox', { name: 'Buscar rádios' })
  await expect(search).toBeVisible()

  const startedAt = new Date()
  const results = []

  for (const [index, radio] of radios.entries()) {
    activeRadio = radio
    await search.fill(radio.name)

    const card = page.locator('.radio-card')
      .filter({ has: page.getByRole('heading', { name: radio.name, exact: true }) })
      .filter({ hasText: radio.city })

    try {
      await expect(card, `A rádio ${radio.name} (${radio.id}) não apareceu na busca.`).toHaveCount(1)
    } catch (error) {
      results.push({
        id: radio.id,
        name: radio.name,
        streamUrl: radio.streamUrl,
        result: 'not-found-in-home',
        message: error.message,
      })
      process.stdout.write(`[${index + 1}/${radios.length}] FALHA de catálogo: ${radio.name}\n`)
      activeRadio = null
      continue
    }

    const startEventIndex = await page.evaluate(() => window.__radioPlaybackEvents.length)
    await card.getByRole('button', { name: `Tocar ${radio.name}`, exact: true }).click()

    const startedAt = Date.now()
    let outcome = null

    while (Date.now() - startedAt < playbackTimeoutMs) {
      outcome = await page.evaluate(({ radioName, startEventIndex, errorGraceMs }) => {
        const currentName = document.querySelector('.player-bar__name')?.textContent.trim()
        if (currentName !== radioName) return null

        const inlineError = document.querySelector('.player-bar__error')?.textContent.trim()
        if (inlineError) return { result: 'unavailable-message', message: inlineError }

        const cardButton = document.querySelector('.radio-card--active .radio-card__play')
        if (cardButton?.getAttribute('aria-label') === `Pausar ${radioName}`) {
          return { result: 'playing' }
        }

        const events = window.__radioPlaybackEvents.slice(startEventIndex)
        if (events.some((event) => event.type === 'playing')) return { result: 'playing' }

        const failedEvent = events.find((event) => event.type === 'error' || event.type === 'play-rejected')
        if (failedEvent && Date.now() - failedEvent.time >= errorGraceMs) {
          return { result: 'media-error', event: failedEvent }
        }

        return null
      }, { radioName: radio.name, startEventIndex, errorGraceMs })

      if (outcome) break
      await page.waitForTimeout(200)
    }

    const observedEvents = await page.evaluate((startEventIndex) => (
      window.__radioPlaybackEvents.slice(startEventIndex)
    ), startEventIndex)

    if (!outcome) {
      const failedResponse = networkEvents.find((event) => event.radioId === radio.id && event.kind === 'response' && event.status >= 400)
      const failedRequest = networkEvents.find((event) => event.radioId === radio.id && event.kind === 'request-failed')
      const stalledEvent = observedEvents.find((event) => event.type === 'stalled')
      outcome = {
        result: failedResponse ? 'http-error' : failedRequest ? 'network-error' : stalledEvent ? 'stalled' : 'timeout',
        message: failedResponse
          ? `O stream respondeu HTTP ${failedResponse.status}.`
          : failedRequest
            ? `Falha de rede ao abrir o stream: ${failedRequest.error}`
            : stalledEvent
              ? `O navegador ficou aguardando áudio por ${playbackTimeoutMs} ms sem iniciar reprodução.`
              : `Nenhuma reprodução nem mensagem de erro em ${playbackTimeoutMs} ms.`,
        events: observedEvents,
      }
    } else if (observedEvents.length) {
      outcome.events = observedEvents
    }

    const result = {
      id: radio.id,
      name: radio.name,
      city: radio.city,
      streamUrl: radio.streamUrl,
      ...outcome,
      network: networkEvents.filter((event) => event.radioId === radio.id),
    }
    results.push(result)

    const label = result.result === 'playing' ? 'OK' : 'FALHA'
    process.stdout.write(`[${index + 1}/${radios.length}] ${label}: ${radio.name}${result.message ? ` — ${result.message}` : ''}\n`)

    await page.locator('.player-bar').getByRole('button', { name: 'Parar' }).click().catch(() => {})
    activeRadio = null
  }

  const report = {
    startedAt: startedAt.toISOString(),
    finishedAt: new Date().toISOString(),
    total: results.length,
    passed: results.filter((result) => result.result === 'playing').length,
    failed: results.filter((result) => result.result !== 'playing').length,
    radios: results,
    pageErrors,
  }

  await mkdir(dirname(reportPath), { recursive: true })
  await writeFile(reportPath, JSON.stringify(report, null, 2), 'utf8')
  process.stdout.write(`Relatório Playwright: ${reportPath}\n`)

  const failures = results.filter((result) => result.result !== 'playing')
  expect(
    failures.map((result) => `${result.name} (${result.id}): ${result.message || result.result}`).join('\n'),
    `${failures.length} de ${results.length} rádios não reproduziram. Consulte ${reportPath}.`,
  ).toBe('')
  expect(pageErrors, 'Erros JavaScript encontrados durante a execução.').toEqual([])
})
