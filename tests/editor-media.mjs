// Start the local editor first: npm run dev
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const base=process.env.BROWSER_BASE_URL || 'http://127.0.0.1:8080';
const executablePath=process.env.CHROME_PATH || (process.platform==='win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : undefined);
const browser=await chromium.launch({executablePath});
const page=await browser.newPage({viewport:{width:1280,height:900}});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
const root='content/projects/wuehans';
function files(dir) {return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(`${dir}/${e.name}`):[`${dir}/${e.name}`]);}
const before=new Map(files(root).map(file=>[file,fs.readFileSync(file)]));
try {
  await page.goto(base+'/keystatic/singleton/mediaLibrary');
  const cards=page.locator('a[href^="/keystatic/collection/media/item/"]');
  await cards.first().waitFor();
  const expected=await fetch(base+'/api/editor-media').then(r=>r.json());
  assert.equal(await cards.count(),expected.length);
  assert.ok(!(await page.locator('body').innerText()).includes('Unsaved'));
  const search=page.getByRole('searchbox',{name:'Medien suchen'});
  await search.fill('tonyblob');
  assert.equal(await cards.count(),2);
  await cards.first().locator('video').waitFor();
  let documentRequests=0;
  const countDocuments=request=>{if(request.isNavigationRequest()&&request.resourceType()==='document')documentRequests++;};
  page.on('request',countDocuments);
  await cards.first().click();
  await page.locator('video[controls]').first().waitFor();
  assert.equal(documentRequests,0,'Medienkarten dürfen nicht das ganze Dokument neu laden');
  // Keystatic's collection breadcrumb must point to the visual overview too.
  await page.getByRole('link',{name:'Medienübersicht',exact:true}).last().click();
  await page.getByRole('searchbox',{name:'Medien suchen'}).waitFor();
  assert.equal(new URL(page.url()).pathname,'/keystatic/singleton/mediaLibrary');
  assert.equal(documentRequests,0,'Auch Rückverweise müssen intern zur Übersicht führen');
  await page.getByRole('link',{name:'Neues Medium hinzufügen'}).focus();
  await page.keyboard.press('Enter');
  await page.waitForURL('**/collection/media/create');
  assert.equal(documentRequests,0,'Auch das Anlegen muss intern navigieren');
  await page.goBack();
  await page.getByRole('searchbox',{name:'Medien suchen'}).fill('tonyblob');
  await cards.first().click();
  await page.locator('video[controls]').first().waitFor();
  page.off('request',countDocuments);
  assert.ok(await page.locator('video[controls]').first().getAttribute('controls') !== null);
  await page.goto(base+'/keystatic/collection/media/item/portfolio-pdf');
  await page.getByRole('link',{name:'PDF öffnen'}).waitFor();
  assert.equal(await page.getByRole('link',{name:'PDF öffnen'}).getAttribute('href'),'/assets/Yannik-Stamm-Portfolio.pdf');
  await page.goto(base+'/keystatic/collection/projects/item/wuehans');
  await page.locator('[data-media-preview="wuehans-desk"]').first().waitFor();
  await page.getByRole('button',{name:'Visuell auswählen: Coverbild',exact:true}).click();
  await page.getByRole('button',{name:'tony-title auswählen',exact:true}).click();
  await page.locator('[data-media-preview="tony-title"]').waitFor();
  const [saved] = await Promise.all([
    page.waitForResponse(response => response.url().includes('/api/keystatic/') && response.request().method() === 'POST'),
    page.getByRole('button',{name:'Save',exact:true}).click(),
  ]);
  assert.ok(saved.ok());
  assert.match(fs.readFileSync(root+'/index.yaml','utf8'),/cover: tony-title/);
  assert.deepEqual(errors,[]);
  await page.goto(base+'/keystatic/singleton/mediaLibrary');
  await cards.first().waitFor();
  await page.screenshot({path:'test-results/media-library.png',fullPage:true});
  console.log('Editor geprüft: Medienübersicht, Videovorschau, Suche, Videoplayer, PDF, visuelle Auswahl und Speichern.');
} finally {
  await browser.close();
  for(const [file,content] of before) fs.writeFileSync(file,content);
}
