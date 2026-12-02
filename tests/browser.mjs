// Stop the editing server, then start the production preview: npm run preview
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const base = process.env.BROWSER_BASE_URL || 'http://127.0.0.1:8080';
const executablePath = process.env.CHROME_PATH || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined);
const browser = await chromium.launch({ executablePath });
fs.mkdirSync('test-results', { recursive: true });
try {
  for (const width of [390, 768, 1440]) {
    for (const colorScheme of ['dark', 'light']) {
      const page = await browser.newPage({ viewport: { width, height: 1000 }, colorScheme });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + '/de/');
      const manifest = await page.locator('#progress-data').textContent().then(JSON.parse);
      assert.equal(await page.locator('.cart[href*="projects/"]').count(), manifest.projects.length);
      assert.deepEqual(errors, []);
      assert.equal(await page.locator('#music').count(), 0);
      assert.equal(await page.locator('header.hud .nav a[href*="music"]').count(), 0);
      assert.equal(await page.locator('.cart[href="/de/projects/music.html"]').count(), 1);
      // Load lazy media before recording the complete page.
      await page.locator('.tower').scrollIntoViewIfNeeded();
      await page.locator('#main').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `test-results/production-${width}-${colorScheme}.png`, fullPage: true });
      await page.locator('header.hud .nav a[href$="stats.html"]').click();
      assert.equal(await page.locator('#contact').count(), 1);
      await page.locator('#contact').scrollIntoViewIfNeeded();
      assert.equal(await page.locator('#stats').count(), 1);
      await page.close();
    }
  }
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.goto(base + '/de/');
  const manifest = JSON.parse(await page.locator('#progress-data').textContent());
  if (manifest.projects.length) {
    await page.locator('.tw-it').first().click({ position: { x: 20, y: 20 } });
    await page.waitForURL('**/de/projects/*.html');
    await page.waitForTimeout(800);
    assert.equal(await page.locator('[data-xp-count]').innerText(), `1/${manifest.projects.length}`);
    await page.goBack();
    assert.ok(!(await page.locator('body').getAttribute('class') || '').includes('fx-busy'));
  }
  await page.goto(base + '/de/projects/music.html');
  assert.equal(await page.locator('body').getAttribute('data-project'), 'music');
  assert.equal(await page.locator('h1').first().innerText(), 'Musik');
  const tvPage = await browser.newPage({ reducedMotion: 'reduce' });
  await tvPage.addInitScript(() => { Math.random = () => 0.5; });
  await tvPage.goto(base + '/de/projects/tony-blob.html');
  assert.deepEqual(await tvPage.locator('.pf-chan').evaluateAll(channels => channels.map(channel => Number(channel.dataset.ch))), [2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(await tvPage.locator('.pf-chan-cap').count(), 0);
  await tvPage.locator('.pf-remote [data-rc="ch"][data-ch="7"]').click();
  try {
    await tvPage.waitForFunction(() => {
      const video = document.querySelector('.pf-chan[data-ch="7"] video');
      return video && Number.isFinite(video.duration) && video.duration > 0 &&
        video.currentTime > video.duration * 0.4 && video.currentTime < video.duration * 0.6 && !video.paused;
    }, null, { timeout: 20000 });
  } catch (error) {
    console.log('TV video state:', await tvPage.locator('.pf-chan[data-ch="7"] video').evaluate(video => ({
      readyState: video.readyState, duration: video.duration, currentTime: video.currentTime,
      paused: video.paused, error: video.error?.message, src: video.currentSrc,
      seekable: Array.from({ length: video.seekable.length }, (_, i) => [video.seekable.start(i), video.seekable.end(i)]),
      buffered: Array.from({ length: video.buffered.length }, (_, i) => [video.buffered.start(i), video.buffered.end(i)]),
    })));
    throw error;
  }
  await tvPage.locator('.pf-remote [data-rc="ch"][data-ch="5"]').click();
  await tvPage.waitForFunction(() => {
    const video = document.querySelector('.pf-chan[data-ch="5"] video');
    return video && Number.isFinite(video.duration) && video.duration > 0 &&
      video.currentTime > video.duration * 0.4 && video.currentTime < video.duration * 0.6 && !video.paused;
  }, null, { timeout: 20000 });
  await tvPage.locator('.pf-remote [data-rc="ch"][data-ch="4"]').click();
  assert.equal(await tvPage.locator('.pf-chan[data-ch="4"]').isVisible(), true);
  await tvPage.locator('.pf-remote [data-rc="ch"][data-ch="0"]').click();
  assert.equal(await tvPage.locator('.pf-chan[data-ch="10"]').isVisible(), true);
  await tvPage.locator('.pf-remote [data-rc="chup"]').click();
  assert.equal(await tvPage.locator('.pf-tv').evaluate(tv => tv.classList.contains('chan')), false);
  await tvPage.locator('.pf-remote [data-rc="chdown"]').click();
  assert.equal(await tvPage.locator('.pf-chan[data-ch="10"]').isVisible(), true);
  await tvPage.locator('.pf-remote [data-rc="ch"][data-ch="1"]').click();
  assert.equal(await tvPage.locator('.pf-tv').evaluate(tv => tv.classList.contains('chan')), false);
  const imageSrc = await tvPage.locator('.gallery img').first().getAttribute('src');
  assert.ok(imageSrc);
  await tvPage.locator('.pf-chan[data-ch="2"]').evaluate((channel, src) => {
    channel.dataset.kind = 'image';
    channel.dataset.src = src;
    channel.dataset.alt = 'Projektbild';
  }, imageSrc);
  await tvPage.locator('.pf-remote [data-rc="ch"][data-ch="2"]').click();
  assert.equal(await tvPage.locator('.pf-chan[data-ch="2"] img').count(), 1);
  assert.equal(await tvPage.locator('.pf-chan[data-ch="2"] video').count(), 0);
  assert.equal(await tvPage.locator('.pf-chan[data-ch="2"] img').getAttribute('src'), imageSrc);
  await tvPage.locator('.pf-remote [data-rc="ch"][data-ch="1"]').click();
  await tvPage.locator('.pf-remote [data-rc="ch"][data-ch="2"]').click();
  assert.equal(await tvPage.locator('.pf-chan[data-ch="2"] img').count(), 1);
  await tvPage.close();
  assert.equal((await page.goto(base + '/keystatic')).status(), 404);
  const noJS = await browser.newPage({ javaScriptEnabled: false });
  await noJS.goto(base + '/');
  assert.equal(await noJS.locator('.cart[href*="projects/"]').count(), manifest.projects.length);
  const blocked = await browser.newPage();
  await blocked.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw Error('disabled'); } }));
  await blocked.goto(base + '/');
  assert.equal(await blocked.locator('[data-xp-count]').innerText(), `0/${manifest.projects.length}`);
  console.log('Browserprüfung: sechs Layouts, Navigation, Fortschritt, TV-Sender, Zurück, ohne JavaScript, gesperrter Speicher, Editor-Ausschluss.');
} finally {
  await browser.close();
}
