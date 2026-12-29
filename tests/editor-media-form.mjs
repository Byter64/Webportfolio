// Requires the running local editor. Creates and removes only its own test medium.
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {parse,stringify} from 'yaml';

const base=process.env.BROWSER_BASE_URL || 'http://127.0.0.1:8080';
const id='medien-formular-test';
const targets=[`content/media/${id}`,`public/assets/media/${id}`].map(p=>path.resolve(p));
for(const target of targets){assert.ok(target.startsWith(process.cwd()+path.sep));assert.ok(!fs.existsSync(target),'Testpfad bereits belegt');}
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || (process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined)});
try {
  const page=await browser.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/keystatic/collection/media/create');
  await page.getByRole('textbox',{name:/^Name des Mediums/}).fill('Medien Formular Test');
  await page.getByText('Kennung: medien-formular-test').waitFor();
  assert.equal(await page.locator('select').count(),0,'Keine Auswahl der Dateiquelle oder des Dateityps');
  assert.equal(await page.getByText('Slug',{exact:true}).count(),0);
  const help=page.getByRole('button',{name:'Hilfe zu Name des Mediums',exact:true});
  await help.focus();
  await page.getByRole('tooltip').waitFor();
  assert.match(await page.getByRole('tooltip').innerText(),/Kennung darüber/);
  assert.doesNotMatch(await page.getByRole('tooltip').innerText(),/slug/i);
  const title=await page.locator('label').filter({hasText:/^Name des Mediums/}).boundingBox();
  const button=await help.boundingBox();
  assert.ok(Math.abs((button.y+button.height/2)-(title.y+title.height/2))<6,'Hilfe steht neben dem Titel');
  assert.ok(button.x>title.x&&button.x<title.x+200);
  await page.keyboard.press('Escape');
  async function choose(file) {
    const chooser=page.waitForEvent('filechooser');
    await page.getByRole('button',{name:/^Datei (auswählen|ersetzen)$/}).click();
    const dialog=await chooser;assert.equal(dialog.isMultiple(),false);
    await dialog.setFiles(file);
  }
  await choose({name:'unsupported.txt',mimeType:'text/plain',buffer:Buffer.from('test')});
  await page.getByRole('alert').filter({hasText:'Bitte ein Bild'}).waitFor();
  await page.getByRole('button',{name:'Create',exact:true}).click();
  assert.ok(!fs.existsSync(targets[0]),'Unbekanntes Format darf nicht gespeichert werden');
  await choose('public/assets/img/portrait.webp');
  await page.getByRole('status').filter({hasText:'Erkannter Dateityp: Bild'}).waitFor();
  for(const label of ['Englisch','Deutsch']) {
    const nativeLabel=page.locator('label').filter({hasText:new RegExp('^'+label+'$')});
    const box=await nativeLabel.boundingBox();
    const helpBox=await page.getByRole('button',{name:label==='Englisch'?'Hilfe zu Englische Beschreibung':'Hilfe zu Deutsche Beschreibung',exact:true}).boundingBox();
    assert.ok(Math.abs((helpBox.y+helpBox.height/2)-(box.y+box.height/2))<6,`${label}: Hilfe neben Titel`);
  }
  async function save(label) {
    const [response]=await Promise.all([
      page.waitForResponse(r=>r.url().includes('/api/keystatic/')&&r.request().method()==='POST'),
      page.getByRole('button',{name:label,exact:true}).click(),
    ]);assert.ok(response.ok());
  }
  await save('Create');
  await page.waitForURL(`**/media/item/${id}`);
  let entry=parse(fs.readFileSync(targets[0]+'/index.yaml','utf8'));
  assert.ok(entry.file.value.endsWith('.webp'));assert.equal(entry.kind,undefined);
  const imagePath=path.resolve('public','.'+entry.file.value);
  assert.ok(fs.readFileSync(imagePath).equals(fs.readFileSync('public/assets/img/portrait.webp')));
  await page.reload();
  await page.getByRole('status').filter({hasText:'Erkannter Dateityp: Bild'}).waitFor();
  await choose('public/assets/Yannik-Stamm-Portfolio.pdf');
  await page.getByRole('status').filter({hasText:'Erkannter Dateityp: PDF'}).waitFor();
  await save('Save');
  entry=parse(fs.readFileSync(targets[0]+'/index.yaml','utf8'));
  assert.ok(entry.file.value.endsWith('.pdf'));
  assert.ok(!fs.existsSync(imagePath),'Dateiwechsel ersetzt die bisherige Datei');
  const previews=await fetch(base+'/api/editor-media').then(r=>r.json());
  assert.equal(previews.find(m=>m.id===id).kind,'pdf');
  // A shared pre-existing asset must remain intact when a medium is replaced.
  const original=fs.readFileSync('public/assets/img/portrait.webp');
  entry.file={discriminant:'existing',value:'public/assets/img/portrait.webp'};
  fs.writeFileSync(targets[0]+'/index.yaml',stringify(entry));
  await page.reload();
  await page.getByRole('status').filter({hasText:'Erkannter Dateityp: Bild'}).waitFor();
  assert.equal(await page.locator('select').count(),0);
  await choose('public/assets/Yannik-Stamm-Portfolio.pdf');
  await page.getByRole('status').filter({hasText:'Erkannter Dateityp: PDF'}).waitFor();
  await save('Save');
  assert.ok(fs.readFileSync('public/assets/img/portrait.webp').equals(original));
  await page.setViewportSize({width:390,height:844});
  await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'Hilfe zu Pixelgrafik',exact:true}).focus();
  const tooltip=page.getByRole('tooltip');await tooltip.waitFor();
  const tooltipBox=await tooltip.boundingBox();
  assert.ok(tooltipBox.x>=0&&tooltipBox.x+tooltipBox.width<=390,'Tooltip bleibt mobil im Fenster');
  assert.ok(tooltipBox.y>=0&&tooltipBox.y+tooltipBox.height<=844,'Tooltip bleibt auch unten vollständig sichtbar');
  await page.screenshot({path:'test-results/media-form-mobile.png',fullPage:true});
  assert.deepEqual(errors,[]);
  console.log('Medienformular: genau eine Datei, automatische Typen, Hilfetext, Upload, Neuladen, Dateiwechsel und Formatprüfung bestanden.');
} finally {
  await browser.close();
  for(const target of targets)fs.rmSync(target,{recursive:true,force:true});
}
