import React,{useEffect,useId,useLayoutEffect,useRef,useState} from 'react';
import {fields} from '@keystatic/core';
import {Help} from './field-help';

// IDs (Kennungen) are never typed. They are made from the title when something is created and stay the same from then
// on: an ID is a project's address, a folder name and what other content refers to, so renaming must not change it.

/** An ID from a title: "Don't Candy Crush!" -> "dont-candy-crush", "Größter Käfer" -> "groesster-kaefer".
 * Lower-case letters, digits and single hyphens (content.ts checks the same). Empty if nothing usable is left. */
export const keyFrom=(title:string)=>title.trim().toLowerCase()
  .replace(/['’‘`´]/g,'')
  .replace(/[äæ]/g,'ae').replace(/[öøœ]/g,'oe').replace(/ü/g,'ue').replace(/å/g,'aa').replace(/ß/g,'ss').replace(/ł/g,'l').replace(/đ/g,'d')
  .normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')
  .slice(0,60).replace(/-+$/,'');
// names Windows does not allow for folders
const reserved=/^(con|prn|aux|nul|com\d|lpt\d)$/;
/** The ID for a new entry: free (upper and lower case count as the same, as folders do on Windows) and usable as a
 * folder. A title without any usable character ("ゲーム") gets the fallback. No title yet: no ID yet. */
export function newKey(title:string,taken:Iterable<string>,fallback:string):string {
  if(!title.trim())return '';
  const used=new Set([...taken].map(id=>id.toLowerCase()));
  const base=keyFrom(title)||fallback;
  if(!used.has(base)&&!reserved.test(base))return base;
  let n=2;
  while(used.has(`${base}-${n}`))n++;
  return `${base}-${n}`;
}

// ---- the title fields tell the ID field of the same form what they contain ----
const titles=new WeakMap<Element,Map<string,string>>();
const TITLE='portfolio:title';
/** Wraps a text field so that the ID field of the same form (or list dialog) can follow it. */
export function titleFor<T extends {Input:any}>(source:string,field:T):T {
  const Input=field.Input;
  return {...field,Input:function TitleField(props:any) {
    const root=useRef<HTMLDivElement>(null);
    useEffect(()=>{
      const form=root.current?.closest('form');
      if(!form)return;
      if(!titles.has(form))titles.set(form,new Map());
      titles.get(form)!.set(source,props.value??'');
      form.dispatchEvent(new CustomEvent(TITLE));
    },[props.value]);
    return <div ref={root} style={{display:'contents'}}><Input {...props}/></div>;
  }};
}
// the first of these titles that is filled in (e.g. English, else German)
function useTitle(root:React.RefObject<HTMLElement|null>,sources:string[]) {
  const [title,setTitle]=useState('');
  useEffect(()=>{
    const form=root.current?.closest('form');
    if(!form)return;
    const read=()=>setTitle(sources.map(source=>titles.get(form)?.get(source)||'').find(value=>value.trim())||'');
    read();
    form.addEventListener(TITLE,read);
    return ()=>form.removeEventListener(TITLE,read);
  },[]);
  return title;
}

export type EditorKeys={projects:string[];media:string[];achievements:string[];sections:Record<string,string[]>};
const noKeys:EditorKeys={projects:[],media:[],achievements:[],sections:{}};
// IDs that exist already (src/editor/keys-endpoint.ts)
function useKeys() {
  const [keys,setKeys]=useState(noKeys);
  useEffect(()=>{
    const controller=new AbortController();
    fetch('/api/editor-keys',{signal:controller.signal,cache:'no-store'}).then(r=>r.ok?r.json():noKeys).then(setKeys).catch(()=>{});
    return ()=>controller.abort();
  },[]);
  return keys;
}
const creating=()=>location.pathname.endsWith('/create');
const small:React.CSSProperties={fontFamily:'system-ui, sans-serif',fontSize:13,lineHeight:1.4,opacity:.75,overflowWrap:'anywhere'};

/** The ID of a project, made from the project name. Only shown, never edited. */
export function projectKeyField() {
  const field=fields.slug({name:{label:'Kennung'},slug:{label:'Kennung'}});
  return {...field,Input:function ProjectKey(props:Parameters<typeof field.Input>[0]) {
    const root=useRef<HTMLDivElement>(null);
    const title=useTitle(root,['project']);
    const {projects}=useKeys();
    const [isNew]=useState(creating);
    const next=isNew?newKey(title,projects,'projekt'):props.value.slug;
    useEffect(()=>{if(isNew&&creating()&&next!==props.value.slug)props.onChange({name:next,slug:next});},[next,props.value.slug]);
    return <div ref={root} style={small}>
      {next?<>Adresse: /projects/<b>{next}</b>.html{isNew?' (aus dem Projektnamen, steht nach dem Anlegen fest)':''}</>:'Die Adresse des Projekts entsteht aus dem Projektnamen.'}
    </div>;
  }};
}

/** Name of a medium with its ID as a small line above. */
export function mediaKeyField() {
  const field=fields.slug({name:{label:'Name des Mediums'},slug:{label:'Kennung'}});
  return {...field,Input:function MediaKey(props:Parameters<typeof field.Input>[0]) {
    const id=useId();
    const input=useRef<HTMLInputElement>(null);
    const {media}=useKeys();
    const [isNew]=useState(creating);
    const [touched,setTouched]=useState(false);
    const {name,slug}=props.value;
    const next=isNew?newKey(name,media,'medium'):slug;
    useEffect(()=>{if(isNew&&creating()&&next!==slug)props.onChange({name,slug:next});},[next,slug,name]);
    // Keystatic does not hand its "show all errors" signal to this field: show the problem once the form is sent
    useEffect(()=>{
      const form=input.current?.closest('form');
      const onSubmit=()=>setTouched(true);
      form?.addEventListener('submit',onSubmit,true);
      return ()=>form?.removeEventListener('submit',onSubmit,true);
    },[]);
    const missing=isNew&&!name.trim()&&(touched||props.forceValidation);
    return <div style={{fontFamily:'system-ui, sans-serif'}}>
      <div style={{...small,marginBottom:8}}>Kennung: {next?<b>{next}</b>:'entsteht aus dem Namen'}</div>
      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
        <label htmlFor={id} style={{fontWeight:600}}>Name des Mediums{isNew?' *':''}</label>
        <Help label="Name des Mediums" text="Der Name hilft dir beim Wiederfinden, du kannst ihn jederzeit ändern. Die Kennung darüber wird beim Anlegen aus dem Namen gebildet und bleibt danach gleich, damit Projekte das Medium weiter finden."/>
      </div>
      <input ref={input} id={id} type="text" aria-required={isNew||undefined} aria-invalid={missing||undefined} aria-describedby={missing?id+'-error':undefined}
        autoFocus={props.autoFocus} value={name} placeholder={isNew?undefined:slug} onChange={event=>props.onChange({name:event.target.value,slug:isNew?newKey(event.target.value,media,'medium'):slug})}
        style={{boxSizing:'border-box',width:'100%',padding:'8px 12px',border:'1px solid '+(missing?'#e5484d':'#7b8797'),borderRadius:6,background:'transparent',color:'inherit',font:'inherit'}}/>
      {missing&&<p id={id+'-error'} role="alert" style={{margin:'6px 0 0',color:'#ff6369'}}>Bitte einen Namen eingeben.</p>}
    </div>;
  }};
}

// IDs given to list entries since the editor was opened, per page: two new sections with the same heading are not
// saved yet, so the endpoint does not know the first one
const given=new Map<string,Set<string>>();
/** The ID of an entry inside a form or list (text section, achievement): made from its title and not shown at all.
 * It follows the title only until it has been saved or its dialog was closed. */
export function hiddenKeyField(sources:string[],fallback:string,takenFrom:(keys:EditorKeys,project:string)=>string[]) {
  const field=fields.text({label:'Kennung'});
  return {...field,Input:function HiddenKey(props:Parameters<typeof field.Input>[0]) {
    const root=useRef<HTMLSpanElement>(null);
    const title=useTitle(root,sources);
    const keys=useKeys();
    const [follows,setFollows]=useState(!props.value);
    const page=location.pathname+' '+sources[0];
    const project=decodeURIComponent(location.pathname.split('/item/')[1]||'');
    const next=follows?newKey(title,[...takenFrom(keys,project),...(given.get(page)||[])],fallback):props.value;
    useEffect(()=>{if(next!==props.value)props.onChange(next);},[next,props.value]);
    const latest=useRef(next);
    latest.current=next;
    useEffect(()=>{
      const form=root.current?.closest('form');
      const onSubmit=()=>{if(latest.current)setFollows(false);};
      form?.addEventListener('submit',onSubmit);
      return ()=>{
        form?.removeEventListener('submit',onSubmit);
        if(latest.current)given.set(page,(given.get(page)||new Set()).add(latest.current));
      };
    },[]);
    // nothing to see: take the row out of the form's grid as well
    useLayoutEffect(()=>{
      const row=root.current?.parentElement;
      if(row&&row.tagName!=='FORM'&&row.childElementCount===1)row.style.display='none';
    },[]);
    return <span ref={root} hidden/>;
  }};
}
