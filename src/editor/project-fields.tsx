import React,{useEffect,useState} from 'react';
import {fields} from '@keystatic/core';
import {EditorLink} from './EditorLink';

type ProjectItem={id:string;name:string;order:number;hidden:boolean;cover:string;alt:string};

export function projectLibraryField() {
  const field=fields.empty();
  return {...field,Input:function ProjectLibrary(){
    const [items,setItems]=useState<ProjectItem[]>([]);
    const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
    useEffect(()=>{
      const controller=new AbortController();
      fetch('/api/editor-projects',{signal:controller.signal,cache:'no-store'})
        .then(response=>{if(!response.ok)throw Error();return response.json();})
        .then(data=>{setItems(data);setStatus('ready');})
        .catch(()=>{if(!controller.signal.aborted)setStatus('error');});
      return ()=>controller.abort();
    },[]);
    return <section aria-label="Projektübersicht" style={{fontFamily:'system-ui, sans-serif'}}>
      <p><EditorLink href="/keystatic/collection/projects/create">Neues Projekt hinzufügen</EditorLink></p>
      {status==='loading'&&<p role="status">Projekte werden geladen …</p>}
      {status==='error'&&<p role="alert">Projekte konnten nicht geladen werden.</p>}
      {status==='ready'&&<div style={{overflowX:'auto'}}><table style={{width:'100%',borderCollapse:'collapse'}}>
        <thead><tr><th scope="col">Cover</th><th scope="col">Projekt</th><th scope="col">Reihenfolge</th><th scope="col">Versteckt</th></tr></thead>
        <tbody>{items.map(item=><tr key={item.id} style={{borderTop:'1px solid #7b8797'}}>
          <td style={{padding:8,width:100}}>{item.cover?<EditorLink href={`/keystatic/collection/projects/item/${encodeURIComponent(item.id)}`} aria-label={`${item.name} bearbeiten`}><img src={item.cover} alt={item.alt} loading="lazy" style={{width:90,height:70,objectFit:'cover',borderRadius:4}}/></EditorLink>:<span>Kein Cover</span>}</td>
          <td style={{padding:8}}><EditorLink href={`/keystatic/collection/projects/item/${encodeURIComponent(item.id)}`}>{item.name}</EditorLink><small style={{display:'block'}}>{item.id}</small></td>
          <td style={{padding:8,textAlign:'center'}}>{item.order}</td>
          <td style={{padding:8,textAlign:'center'}}>{item.hidden?'Ja':'Nein'}</td>
        </tr>)}</tbody>
      </table></div>}
    </section>;
  }};
}
