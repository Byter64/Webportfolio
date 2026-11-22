// One-time, idempotent migration of retired project editor fields.
import fs from 'node:fs';
import path from 'node:path';

for (const id of fs.readdirSync('content/projects')) {
  const filename=path.join('content/projects',id,'index.yaml');
  if (!fs.existsSync(filename)) continue;
  const original=fs.readFileSync(filename,'utf8');
  const newline=original.includes('\r\n')?'\r\n':'\n';
  let lines=original.split(/\r?\n/).filter(line=>!/^storyType:/.test(line));
  const start=lines.findIndex(line=>line==='badge:');
  if (start>=0 && lines[start+1]?.startsWith('  discriminant:')) continue;
  if (start>=0) {
    let end=start+1;
    while(end<lines.length && (lines[end]==='' || /^\s/.test(lines[end])))end++;
    const previous=lines.slice(start+1,end).filter(Boolean);
    lines.splice(start,end-start,'badge:','  discriminant: true','  value:',...previous.map(line=>'  '+line));
  } else {
    if(lines.at(-1)==='')lines.pop();
    lines.push('badge:','  discriminant: false','');
  }
  fs.writeFileSync(filename,lines.join(newline));
}
