import assert from 'node:assert/strict'

export async function checkMotion(page) {
  const resources = []
  page.on('request', req => resources.push(req.url()))
  await page.goto('https://rs.test/')
  await page.locator('main h1').waitFor()
  assert.equal(await page.locator('video').count(), 0)
  assert(!resources.some(src => /dragon-transicion|rs-splash|\.webm|\.mp4/.test(src)))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()
  await page.waitForFunction(() => document.querySelector('video')?.currentTime > 0.3)
  const video = page.locator('video')
  await page.locator('#splash').waitFor({ state: 'detached' })
  await page.waitForFunction(() => getComputedStyle(document.querySelector('video')).opacity === '1')
  const stats = await video.evaluate(v => {
    const { totalVideoFrames, droppedVideoFrames } = v.getVideoPlaybackQuality()
    return { width: v.videoWidth, height: v.videoHeight, totalVideoFrames, droppedVideoFrames }
  })
  assert(stats.totalVideoFrames > stats.droppedVideoFrames)
  console.log('Video de portada al terminar la bienvenida', stats)
  const visible = await video.evaluate(async v => {
    const start = v.getVideoPlaybackQuality()
    await new Promise(resolve => setTimeout(resolve, 1700))
    const end = v.getVideoPlaybackQuality()
    return { frames: end.totalVideoFrames - start.totalVideoFrames, dropped: end.droppedVideoFrames - start.droppedVideoFrames }
  })
  assert(visible.frames > visible.dropped)
  console.log('Video visible', visible)
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
  await page.waitForFunction(() => document.querySelector('video').paused)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await page.waitForFunction(() => !document.querySelector('video').paused)
  const link = page.locator('nav a[href="/noticias"]').first()
  await link.click()
  const motion = await page.evaluate(async () => {
    const dragon = document.querySelector('.animate-dragon-fly')
    const initial = dragon.getBoundingClientRect().x
    const times = []
    await new Promise(resolve => {
      const frame = now => {
        times.push(now)
        if (now - times[0] > 320) resolve()
        else requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
    return { frames: times.length, loaded: dragon.naturalWidth > 0, moved: dragon.getBoundingClientRect().x < initial }
  })
  assert(motion.moved && motion.loaded)
  await page.waitForURL('https://rs.test/noticias')
  await page.locator('main article h2').first().waitFor()
  await page.waitForFunction(() => !document.documentElement.classList.contains('arriving'))
  assert(!resources.slice(resources.lastIndexOf('https://rs.test/noticias')).some(s => s.includes('rs-splash')))
  console.log('Transición a noticias', motion)
}
