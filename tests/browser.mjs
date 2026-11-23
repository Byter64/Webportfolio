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
  assert.equal((await page.goto(base + '/keystatic')).status(), 404);
  const noJS = await browser.newPage({ javaScriptEnabled: false });
  await noJS.goto(base + '/');
  assert.equal(await noJS.locator('.cart[href*="projects/"]').count(), manifest.projects.length);
  const blocked = await browser.newPage();
  await blocked.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw Error('disabled'); } }));
  await blocked.goto(base + '/');
  assert.equal(await blocked.locator('[data-xp-count]').innerText(), `0/${manifest.projects.length}`);
  console.log('Browserprüfung: sechs Layouts, Navigation, Fortschritt, Zurück, ohne JavaScript, gesperrter Speicher, Editor-Ausschluss.');
} finally {
  await browser.close();
}
