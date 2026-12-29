import test from 'node:test';
import assert from 'node:assert/strict';
import { publicAssetUrl, mediaPreviews } from '../src/lib/media-preview';
import { mediaRelationship, mediaFileField, mediaLibraryField } from '../src/editor/media-fields';
import {fileExtension,maxMediaBytes,mediaFormat} from '../src/lib/media-file';
import {loadContent} from '../src/lib/content';
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import {parse} from 'yaml';

test('preview URLs allow local assets but reject foreign URLs and traversal', () => {
  assert.equal(publicAssetUrl('public/assets/img/test.webp'), '/assets/img/test.webp');
  assert.equal(publicAssetUrl('public\\assets\\img\\test.webp'), '/assets/img/test.webp');
  assert.equal(publicAssetUrl('/assets/media/New image.png'), '/assets/media/New image.png');
  for (const value of [null, 'https://example.com/x.jpg', '/assets/../secret', '/assets/%2e%2e/secret', '/assets/x#fragment']) assert.equal(publicAssetUrl(value), '');
});

test('one file infers image, uploaded video, PDF and missing sources', () => {
  const entries = mediaPreviews([
    {slug:'image',entry:{file:{value:'public/assets/img/test.webp'},alt:{en:'English',de:'Deutsch'}}},
    {slug:'video',entry:{file:{value:'/assets/media/video.mp4'}}},
    {slug:'pdf',entry:{file:{value:'public/assets/test.pdf'}}},
    {slug:'empty',entry:{}},
  ]);
  assert.equal(entries.find(m=>m.id==='video').kind,'video');
  assert.equal(entries.find(m=>m.id==='image').alt,'Deutsch');
  assert.equal(entries.find(m=>m.id==='empty').url,'');
  assert.equal(entries.find(m=>m.id==='pdf').kind,'pdf');
});

test('file type is automatic, case insensitive, and unsupported formats are rejected',()=>{
  assert.equal(mediaFormat('public/assets/Foto.JPG').kind,'image');
  assert.equal(mediaFormat('.webm').mime,'video/webm');
  assert.equal(mediaFormat('File.PDF').kind,'pdf');
  for(const value of ['unknown','file.exe','photo.tiff','',null])assert.equal(mediaFormat(value),null);
  assert.throws(()=>mediaFileField().values.existing.validate('public/assets/font.woff2'),/Bitte ein Bild/);
});

test('all media store one file and derive type; the project showreel is on channel 2',async()=>{
  const c=await loadContent();
  for(const m of Object.values(c.media) as any[]){
    const raw=parse(fs.readFileSync(`content/media/${m.id}/index.yaml`,'utf8'));
    assert.ok(raw.file.value);
    for(const key of ['kind','image','mp4','webm','pdf','poster'])assert.equal(raw[key],undefined);
    assert.equal(m.kind,mediaFormat(raw.file.value).kind);
  }
  const video=c.projects.find(p=>p.id==='tony-blob');
  assert.equal(video.heroAsset.kind,'image');
  assert.equal(video.tvOverrides[2].mime,'video/mp4');
  assert.equal(c.media['tonyblob-showreel-webm'].mime,'video/webm');
});

test('every medium is a file in the repository, small enough for GitHub and not ignored by git',async()=>{
  const files=Object.values((await loadContent()).media).map((m:any)=>'public'+m.url);
  for(const file of files){
    assert.match(file,/^public\/assets\//);
    assert.ok(!file.includes('..'),file);
    assert.ok(fs.statSync(file).size<=maxMediaBytes,file);
  }
  const ignored=spawnSync('git',['check-ignore','--no-index','--stdin'],{input:[...files,'public/assets/media/dist/file/value.png'].join('\n'),encoding:'utf8'});
  if(ignored.status!==128)assert.equal(ignored.stdout,''); // 128: not a git checkout
});

test('uploads are named without a doubled dot and have a size limit',()=>{
  assert.equal(fileExtension('Mein Trailer.v2.webm'),'webm');
  assert.equal(fileExtension('ohne-endung'),'');
  const upload=mediaFileField().values.upload;
  const file=(bytes:number)=>({data:{length:bytes} as Uint8Array,extension:'webm',filename:'a.webm'});
  assert.equal(upload.validate(file(10)).extension,'webm');
  assert.throws(()=>upload.validate(file(maxMediaBytes+1)),/höchstens 95 MB/);
});

test('preview field wrappers preserve the existing stored values', () => {
  const relation=mediaRelationship('Cover');
  assert.deepEqual(relation.serialize(relation.parse('image')), {value:'image'});
  const reference=mediaFileField().values.existing;
  assert.deepEqual(reference.serialize(reference.parse('public/assets/img/test.webp')), {value:'public/assets/img/test.webp'});
  assert.deepEqual(mediaLibraryField().serialize(null), {value:undefined});
});
