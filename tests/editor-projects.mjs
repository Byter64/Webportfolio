// Requires the local editor; verifies the rendered project overview and form.
import fs from 'node:fs';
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
  assert.equal(await page.locator('tbody tr').count(),fs.readdirSync('content/projects').length);
  assert.ok(await page.locator('tbody img').evaluateAll(images=>images.every(image=>image.complete&&image.naturalWidth>0)));
  await page.getByRole('link',{name:'wueHans',exact:true}).click();
  const hidden=page.getByRole('checkbox',{name:'Versteckt'});
  await hidden.waitFor();
  assert.equal(await hidden.isChecked(),false);
  assert.equal(await page.getByText('Slug',{exact:true}).count(),0);
  assert.equal(await page.getByRole('textbox',{name:/kennung/i}).count(),0,'Kennungen werden nicht eingegeben');
  assert.ok(await page.getByText('Adresse: /projects/wuehans.html').count());
  assert.equal(await page.getByRole('button',{name:'regenerate'}).count(),0);
  assert.equal(await page.getByText('Textart',{exact:true}).count(),0);
  assert.equal(await page.getByText('Schlagwörter',{exact:true}).count(),0);
  assert.equal(await page.getByText('Kurzinfos',{exact:true}).count(),1);
  assert.equal(await page.getByText('Stichwörter',{exact:true}).count(),1);
  const englishKeywords=page.getByRole('textbox',{name:'English (ein Stichwort pro Zeile)'});
  const germanKeywords=page.getByRole('textbox',{name:'Deutsch (ein Stichwort pro Zeile)'});
  assert.match(await englishKeywords.inputValue(),/SystemVerilog\nVerilog/);
  assert.match(await germanKeywords.inputValue(),/SystemVerilog\nVerilog/);
  assert.equal(await page.getByRole('checkbox',{name:'Projekt-Achievement aktivieren'}).isChecked(),true);
  assert.equal(await page.getByRole('textbox',{name:'Reihenfolge'}).count(),1);
  assert.ok(await page.locator('[data-media-preview="wuehans-desk"] img').count());
  await page.getByRole('button',{name:'Hilfe zu Reihenfolge'}).focus();
  assert.match(await page.getByRole('tooltip').innerText(),/Kleinere Zahlen/);
  await page.goto(base+'/keystatic/collection/projects/item/mitzi');
  const achievement=page.getByRole('checkbox',{name:'Projekt-Achievement aktivieren'});
  await achievement.waitFor();
  assert.equal(await achievement.isChecked(),false);
  await page.goto(base+'/keystatic/collection/projects/create');
  await page.getByRole('textbox',{name:'Projektname'}).fill('Beispiel: Größtes Projekt');
  await page.getByText('/projects/beispiel-groesstes-projekt.html').waitFor();
  assert.equal(await page.getByRole('button',{name:'regenerate'}).count(),0);
  assert.deepEqual(errors,[]);
  console.log('Projektübersicht: Cover, Reihenfolge, Versteckt und Bearbeitungsformular geprüft.');
} finally {await browser.close();}
