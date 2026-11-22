// Idempotent migration from separate image/video/PDF fields to one file per medium.
import fs from 'node:fs';
import {parse,stringify} from 'yaml';
const mediaDir='content/media';
const ids=fs.readdirSync(mediaDir).filter(id=>fs.existsSync(`${mediaDir}/${id}/index.yaml`));
const taken=new Set(ids),writes=[],posters=new Map();
for(const id of ids) {
  const path=`${mediaDir}/${id}/index.yaml`,entry=parse(fs.readFileSync(path,'utf8'));
  const {kind,image,mp4,webm,pdf,poster,...rest}=entry;
  if(poster)posters.set(id,poster);
  const old={image,mp4,webm,pdf};
  const candidates=Object.entries(old).filter(([,source])=>source?.value);
  const primary=entry.file?.value?entry.file:old[kind==='video'?'mp4':kind==='pdf'?'pdf':'image'] || candidates[0]?.[1];
  if(!primary?.value)throw new Error(`${path}: Keine Datei vorhanden; bitte vor der Migration prüfen.`);
  if(!entry.file || candidates.length || kind || poster)writes.push([path,{...rest,file:primary}]);
  const used=new Set([primary.value]);
  for(const [suffix,source] of candidates) {
    if(used.has(source.value))continue;
    used.add(source.value);
    let extra=`${id}-${suffix}`,n=2;
    while(taken.has(extra))extra=`${id}-${suffix}-${n++}`;
    taken.add(extra);
    writes.push([`${mediaDir}/${extra}/index.yaml`,{key:extra,file:source,alt:entry.alt,pixel:false}]);
  }
}
for(const id of fs.readdirSync('content/projects')) {
  const path=`content/projects/${id}/index.yaml`;
  if(!fs.existsSync(path))continue;
  const project=parse(fs.readFileSync(path,'utf8'));
  if(posters.has(project.hero)&&!project.heroPoster)writes.push([path,{...project,heroPoster:posters.get(project.hero)}]);
}
for(const [path,value] of writes){fs.mkdirSync(path.slice(0,path.lastIndexOf('/')),{recursive:true});fs.writeFileSync(path,stringify(value));}
console.log(`${writes.length} Inhaltsdateien migriert; keine Mediendateien entfernt oder kopiert.`);
