import React,{useId,useRef,useState} from 'react';
import {fields} from '@keystatic/core';
import {buttonStyle,Loading,mediaRelationship,Preview,textStyle,useMedia} from './media-fields';
import {Help} from './field-help';

// The gallery as one picker: every click on a medium puts it into the gallery or takes it out again, the number in the
// corner is its place. Stored as before: a list of { media, caption { en, de } }.
/** The gallery after a click on a medium: gone if it was in (every time it occurs), else added at the end. */
export function toggled<T extends {id:string}>(items:T[],id:string,create:(id:string)=>T):T[] {
  return items.some(item=>item.id===id)?items.filter(item=>item.id!==id):[...items,create(id)];
}
// media of this project first: "cartastrophe-gameplay1" on the page of the project "cartastrophe"
export function projectFirst<T extends {id:string}>(items:T[],project:string):T[] {
  const word=project.split('-')[0];
  const own=(item:T)=>!!word&&item.id.toLowerCase().startsWith(word);
  return [...items.filter(own),...items.filter(item=>!own(item))];
}

const badge:React.CSSProperties={position:'absolute',top:6,left:6,zIndex:1,minWidth:24,height:24,padding:'0 6px',boxSizing:'border-box',display:'grid',placeItems:'center',
  background:'#FFD500',color:'#0B1120',borderRadius:12,font:'700 13px/1 system-ui, sans-serif',boxShadow:'0 1px 3px rgba(0,0,0,.6)'};
const inputStyle:React.CSSProperties={boxSizing:'border-box',width:'100%',padding:'6px 9px',border:'1px solid #7b8797',borderRadius:6,background:'transparent',color:'inherit',font:'inherit',fontSize:14};

type Item={id:string;key?:string;caption?:{en:string;de:string}};
export function galleryField(label:string) {
  const text=(name:string)=>fields.text({label:name,multiline:true});
  const field=fields.array(fields.object({
    media:mediaRelationship('Bild oder Video',['image','video']),
    caption:fields.object({en:text('English'),de:text('Deutsch')},{label:'Bildunterschrift'}),
  }),{label});
  return {...field,Input:function Gallery(props:any) {
    const {items:media,state,refresh}=useMedia();
    const [open,setOpen]=useState(false);
    const [query,setQuery]=useState('');
    const id=useId();
    // captions of media taken out by a click, in case they are put back
    const removed=useRef(new Map<string,Item['caption']>());
    const elements:any[]=props.elements;
    const items:Item[]=elements.map(e=>({id:e.fields.media.value||'',key:e.key}));
    const byId=new Map(media.map(m=>[m.id,m]));
    const toggle=(mediaId:string)=>{
      elements.filter(e=>(e.fields.media.value||'')===mediaId).forEach(e=>removed.current.set(mediaId,{en:e.fields.caption.fields.en.value,de:e.fields.caption.fields.de.value}));
      const next=toggled(items,mediaId,newId=>({id:newId,caption:removed.current.get(newId)||{en:'',de:''}}));
      props.onChange(next.map(item=>item.key!==undefined?{key:item.key}:{key:undefined,value:{media:item.id,caption:item.caption}}));
    };
    const project=decodeURIComponent(location.pathname.split('/item/')[1]||'');
    const search=query.toLocaleLowerCase('de');
    const choice=projectFirst(media.filter(m=>m.kind!=='pdf'),project).filter(m=>`${m.id} ${m.name||''} ${m.alt}`.toLocaleLowerCase('de').includes(search));
    const nameOf=(mediaId:string)=>byId.get(mediaId)?.name||mediaId||'Leerer Eintrag';
    const picture=(mediaId:string)=>byId.has(mediaId)?<Preview media={byId.get(mediaId)!} thumbnail/>:<span style={{display:'grid',placeItems:'center',height:110,opacity:.7}}>{state==='loading'?'…':'fehlt'}</span>;
    return <section aria-labelledby={id} style={textStyle}>
      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
        <span id={id} style={{fontWeight:600}}>{label}{items.length?` (${items.length})`:''}</span>
        <Help label={label} text="Klick auf ein Bild oder Video nimmt es in die Galerie auf, ein zweiter Klick nimmt es wieder heraus. Die Zahl zeigt den Platz, die Reihenfolge ist die, in der du klickst. Gespeichert wird wie immer mit „Save“."/>
      </div>
      {items.length>0&&<ol aria-label="Ausgewählt" style={{listStyle:'none',margin:'0 0 12px',padding:0,display:'flex',flexWrap:'wrap',gap:8}}>
        {items.map((item,i)=><li key={item.key}>
          <button type="button" title={`${nameOf(item.id)} (Klick nimmt es heraus)`} aria-label={`${i+1}: ${nameOf(item.id)} herausnehmen`} onClick={()=>toggle(item.id)}
            style={{...buttonStyle,position:'relative',width:104,height:66,padding:0,overflow:'hidden',display:'block'}}>
            <span style={{...badge,top:3,left:3,minWidth:20,height:20,fontSize:12}}>{i+1}</span>
            <span style={{display:'block',margin:'-22px 0'}}>{picture(item.id)}</span>
          </button></li>)}
      </ol>}
      <button type="button" style={buttonStyle} aria-expanded={open} aria-controls={id+'-panel'} onClick={()=>{if(!open)refresh();setOpen(!open);}}>{open?'Auswahl schließen':'Bilder und Videos auswählen'}</button>
      {open&&<div id={id+'-panel'} style={{marginTop:14}}>
        <input type="search" aria-label="Medien suchen" placeholder="Medien suchen" value={query} onChange={e=>setQuery(e.target.value)} style={{...inputStyle,marginBottom:12}}/>
        <Loading state={state}/>
        {state==='ready'&&!choice.length&&<p>Keine passenden Medien gefunden.</p>}
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill, minmax(150px, 1fr))',gap:12}}>
          {choice.map(m=>{
            const place=items.findIndex(item=>item.id===m.id);
            return <button type="button" key={m.id} aria-pressed={place>=0} aria-label={`${m.name||m.id}${place>=0?`, Platz ${place+1}`:''}`} onClick={()=>toggle(m.id)}
              style={{...buttonStyle,position:'relative',outline:place>=0?'3px solid #FFD500':undefined,outlineOffset:-1}}>
              {place>=0&&<span style={badge}>{place+1}</span>}
              <Preview media={m} thumbnail/><span style={{display:'block',overflowWrap:'anywhere',padding:8}}>{m.name||m.id}</span>
            </button>;
          })}
        </div>
      </div>}
      {items.length>0&&<details style={{marginTop:14}}>
        <summary style={{cursor:'pointer'}}>Bildunterschriften (optional)</summary>
        {elements.map((e,i)=>{const caption=e.fields.caption.fields;return <div key={e.key} style={{display:'flex',gap:12,alignItems:'center',marginTop:12}}>
          <div style={{position:'relative',flex:'none',width:104,height:66,overflow:'hidden',borderRadius:6}}><span style={{...badge,top:3,left:3,minWidth:20,height:20,fontSize:12}}>{i+1}</span><div style={{margin:'-22px 0'}}>{picture(e.fields.media.value||'')}</div></div>
          <div style={{flex:1,display:'grid',gap:6}}>{(['en','de'] as const).map(lang=><input key={lang} type="text" style={inputStyle} placeholder={lang==='en'?'English':'Deutsch (leer: englische Unterschrift)'}
            aria-label={`Bildunterschrift ${i+1}, ${lang==='en'?'Englisch':'Deutsch'}`} value={caption[lang].value} onChange={event=>caption[lang].onChange(event.target.value)}/>)}</div>
        </div>;})}
      </details>}
    </section>;
  }};
}
