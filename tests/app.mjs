import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { places } from '../src/data.js'
const server = await preview({ preview: { host: '127.0.0.1', port: 4173 } })
let browser
try {
  browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  const page = await browser.newPage({ viewport: { width: 1440, height: 940 } })
  page.setDefaultTimeout(4000)
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const btn = (name) => page.getByRole('button', { name, exact: true })
  const cards = page.locator('article')
  const checkCount = async (n) => {
    assert.equal(await cards.count(), n)
    assert.equal(await page.locator('.pin-anchor').count(), n)
  }
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForSelector('.leaflet-tile-loaded')
  await checkCount(places.length)
  await page.locator('.pin-anchor[title="Centro Médico Velázquez"]').click()
  await page.locator('.preview-link').click()
  assert.match(await page.locator('dialog').innerText(), /Ecografía abdominal/)
  await page.locator('dialog .primary').click()
  assert.match(await page.locator('dialog').innerText(), /No se ha solicitado/)
  await btn('Entendido').click()
  await btn('Guardar Centro Médico Velázquez').click()
  await page.reload()
  await btn('Guardados').click()
  await checkCount(1)
  await btn('Guardados').click()
  await btn('Seguro').click()
  await btn('Adeslas').click()
  await btn('Misma visita').click()
  await checkCount(places.filter((p) => p.cover === 0 && p.same).length)
  await btn('Especialidad').click()
  await btn('Gastroenterología').click()
  await checkCount(
    places.filter((p) => p.cover === 0 && p.same && p.services.includes('Gastroenterología')).length,
  )
  await btn('Lista').click()
  assert(await page.locator('.map').isHidden())
  await btn('Limpiar filtros').click()
  await btn('Laboratorios').click()
  await btn('Sin cita').click()
  await checkCount(places.filter((p) => p.lab && p.walk).length)
  await btn('Más filtros').click()
  await page.getByLabel('Reserva online').check()
  await btn('Aplicar filtros').click()
  await checkCount(places.filter((p) => p.lab && p.walk && p.book).length)
  await btn('Limpiar filtros').click()
  await page.locator('.search input').fill('chamberi')
  await checkCount(places.filter((p) => p.district === 'Chamberí').length)
  await page.locator('.search input').fill('sin resultado')
  await checkCount(0)
  await btn('Ver todos los centros').click()
  await btn('Mapa').click()
  for (const width of [1440, 1280, 1024, 900, 821, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 820 })
    await page.waitForFunction((w) => document.querySelector('.results').hidden === w <= 820, width)
    assert(
      await page.evaluate(() => document.querySelector('header').scrollWidth <= window.innerWidth),
      'header overflow at ' + width,
    )
    await btn('Lista').click()
    assert(
      await page.evaluate(() => {
        let r = document.querySelector('.results')
        return r.scrollWidth <= r.clientWidth
      }),
      'list overflow at ' + width,
    )
    await btn('Mapa').click()
  }
  await btn('Más filtros').click()
  await page.getByLabel('Distrito').selectOption({ label: 'Retiro' })
  await btn('Aplicar filtros').click()
  await page.locator('.mobile-count').click()
  await checkCount(places.filter((p) => p.district === 'Retiro').length)
  assert.deepEqual(errors, [])
  console.log(
    'OK · Mapa, lista, seguro, especialidades, laboratorio, búsqueda, reserva simulada, guardados y ocho tamaños de pantalla.',
  )
} finally {
  await browser?.close()
  server.httpServer.close()
}
