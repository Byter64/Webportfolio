import React,{useEffect,useId,useRef,useState} from 'react';
import {fields} from '@keystatic/core';
import {Help} from './field-help';

// the ID becomes the project's address and folder: lower-case letters, digits and single hyphens (content.ts checks the same)
export const projectKeyPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// a usable ID made from what was typed, e.g. "DontCandyCrash" -> "dont-candy-crash", "Tony Blob!" -> "tony-blob"
export const suggestProjectKey=(value:string)=>value
  .replace(/([a-z0-9äöüß])([A-ZÄÖÜ])/g,'$1-$2')
  .toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss')
  .normalize('NFKD').replace(/[̀-ͯ]/g,'')
  .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
// while typing or pasting: only allowed characters get into the field ("DontCandyCrash" -> "dont-candy-crash",
// spaces and other characters -> "-", umlauts -> ae/oe/ue). A hyphen at the end may stay while typing; saving refuses it.
export const typedProjectKey=(value:string)=>value
  .replace(/([a-z0-9äöüß])([A-ZÄÖÜ])/g,'$1-$2')
  .toLowerCase().replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').replace(/ß/g,'ss')
  .normalize('NFKD').replace(/[̀-ͯ]/g,'')
  .replace(/[^a-z0-9-]+/g,'-').replace(/-{2,}/g,'-').replace(/^-+/,'');
export function projectKeyProblem(value:string,taken?:Set<string>):string|null {
  if(!value.trim())return 'Bitte eine Kennung eingeben.';
  if(!projectKeyPattern.test(value))return 'Nur Kleinbuchstaben, Ziffern und einzelne Bindestriche, ohne Leerzeichen, z. B. dont-candy-crash.';
  if(taken?.has(value))return 'Diese Kennung hat schon ein anderes Projekt.';
  return null;
}

// IDs of the other projects (from the editor's project list), to catch a duplicate while typing
function useTakenKeys(own:string) {
  const [initial]=useState(own);
  const [taken,setTaken]=useState<Set<string>>(new Set());
  useEffect(()=>{
    const controller=new AbortController();
    fetch('/api/editor-projects',{signal:controller.signal,cache:'no-store'}).then(r=>r.ok?r.json():[])
      .then((items:{id:string}[])=>setTaken(new Set(items.map(item=>item.id).filter(id=>id!==initial)))).catch(()=>{});
    return ()=>controller.abort();
  },[initial]);
  return taken;
}

/** Keystatic stores both a display name and an ID for a slug field. Projects
 * already have a separate display name, so expose just the permanent ID. */
export function projectKeyField() {
  const field=fields.slug({name:{label:'Kennung'},slug:{label:'Kennung',validation:{pattern:{regex:projectKeyPattern,message:'Nur Kleinbuchstaben, Ziffern und Bindestriche.'}}}});
  return {...field,Input:function ProjectKey(props:Parameters<typeof field.Input>[0]) {
    const id=useId();
    const [touched,setTouched]=useState(false);
    const input=useRef<HTMLInputElement>(null);
    // Keystatic does not hand its "show all errors" signal to this field: show the problem once the form is sent
    useEffect(()=>{
      const form=input.current?.closest('form');
      const onSubmit=()=>setTouched(true);
      form?.addEventListener('submit',onSubmit,true);
      return ()=>form?.removeEventListener('submit',onSubmit,true);
    },[]);
    const value=props.value.slug;
    const taken=useTakenKeys(value);
    const problem=projectKeyProblem(value,taken);
    const show=!!problem&&(touched||props.forceValidation);
    const suggestion=problem&&value.trim()?suggestProjectKey(value):'';
    const set=(slug:string)=>props.onChange({name:slug,slug});
    return <div style={{fontFamily:'system-ui, sans-serif'}}>
      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
        <label htmlFor={id} style={{fontWeight:600}}>Kennung *</label>
        <Help label="Kennung" text="Die Kennung bestimmt die Projektadresse und verbindet das Projekt mit anderen Inhalten. Erlaubt sind Kleinbuchstaben, Ziffern und Bindestriche, z. B. dont-candy-crash. Andere Zeichen werden beim Tippen umgewandelt. Nur beim Anlegen festlegen; eine spätere Änderung verändert die Adresse."/>
      </div>
      {/* no native "required": the browser's own bubble would stop Keystatic from checking the other fields */}
      <input ref={input} id={id} type="text" aria-required="true" aria-label="Kennung" aria-invalid={show||undefined} aria-describedby={show?id+'-error':undefined}
        autoFocus={props.autoFocus} value={value} onBlur={()=>setTouched(true)}
        onChange={event=>set(typedProjectKey(event.target.value))}
        style={{boxSizing:'border-box',width:'100%',padding:'8px 12px',border:'1px solid '+(show?'#e5484d':'#7b8797'),borderRadius:6,background:'transparent',color:'inherit',font:'inherit'}}/>
      {show&&<p id={id+'-error'} role="alert" style={{margin:'6px 0 0',color:'#ff6369'}}>
        {problem}
        {suggestion&&suggestion!==value&&!taken.has(suggestion)&&<> <button type="button" onClick={()=>set(suggestion)}
          style={{marginLeft:6,padding:'2px 8px',border:'1px solid currentColor',borderRadius:4,background:'transparent',color:'inherit',font:'inherit',cursor:'pointer'}}>„{suggestion}“ übernehmen</button></>}
      </p>}
    </div>;
  }};
}
