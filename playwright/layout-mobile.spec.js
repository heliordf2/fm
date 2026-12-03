import { expect, test } from '@playwright/test'

for (const viewport of [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1365, height: 900 },
]) {
  test(`conteúdo e layout sem overflow em ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'Como escolher e ouvir rádios FM e AM online' })).toBeVisible()
    const homeWidth = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }))
    expect(homeWidth.content, `Overflow na home em ${viewport.name}`).toBeLessThanOrEqual(homeWidth.viewport + 1)

    await page.goto('/relaxar')
    await expect(page.getByRole('heading', { name: 'Temporizador de sessão' })).toBeVisible()
    const relaxWidth = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth }))
    expect(relaxWidth.content, `Overflow em /relaxar em ${viewport.name}`).toBeLessThanOrEqual(relaxWidth.viewport + 1)

    await page.goto('/')
    const firstRadio = page.locator('.radio-card').first()
    await firstRadio.getByRole('button', { name: /Tocar/ }).click()
    const result = await page.evaluate(() => {
      const player = document.querySelector('.player-bar')?.getBoundingClientRect()
      const ads = [...document.querySelectorAll('.ad-unit')].filter((node) => getComputedStyle(node).display !== 'none')
      return { playerVisible: !!player && player.height > 0, renderedAds: ads.length, adsOverlapPlayer: ads.some((node) => { const box = node.getBoundingClientRect(); return box.bottom > player.top && box.top < player.bottom }) }
    })
    expect(result.playerVisible).toBeTruthy()
    expect(result.renderedAds, 'Blocos manuais não configurados não devem aparecer').toBe(0)
    expect(result.adsOverlapPlayer).toBeFalsy()
  })
}
