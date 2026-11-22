// Requires the local editor; verifies the rendered project overview and form.
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';

const base=process.env.BROWSER_BASE_URL||'http://127.0.0.1:8080';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||(process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined)});
try {
  const page=await browser.newPage();
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base+'/keystatic/collection/projects');
  await page.getByRole('table').waitFor();
  assert.ok(page.url().endsWith('/keystatic/singleton/projectLibrary'));
  assert.deepEqual(await page.locator('thead th').allInnerTexts(),['Cover','Projekt','Reihenfolge','Versteckt']);
  assert.equal(await page.locator('tbody tr').count(),7);
  assert.ok(await page.locator('tbody img').evaluateAll(images=>images.every(image=>image.complete&&image.naturalWidth>0)));
  await page.getByRole('link',{name:'wueHans',exact:true}).click();
  const hidden=page.getByRole('checkbox',{name:'Versteckt'});
  await hidden.waitFor();
  assert.equal(await hidden.isChecked(),false);
  assert.equal(await page.getByText('Slug',{exact:true}).count(),0);
  assert.equal(await page.getByRole('textbox',{name:'Reihenfolge'}).count(),1);
  assert.ok(await page.locator('[data-media-preview="wuehans-desk"] img').count());
  await page.getByRole('button',{name:'Hilfe zu Reihenfolge'}).focus();
  assert.match(await page.getByRole('tooltip').innerText(),/Kleinere Zahlen/);
  assert.deepEqual(errors,[]);
  console.log('Projektübersicht: Cover, Reihenfolge, Versteckt und Bearbeitungsformular geprüft.');
} finally {await browser.close();}
