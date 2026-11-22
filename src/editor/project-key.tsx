import React,{useId} from 'react';
import {fields} from '@keystatic/core';
import {Help} from './field-help';

/** Keystatic stores both a display name and an ID for a slug field. Projects
 * already have a separate display name, so expose just the permanent ID. */
export function projectKeyField() {
  const field=fields.slug({name:{label:'Kennung'},slug:{label:'Kennung'}});
  return {...field,Input:function ProjectKey(props:Parameters<typeof field.Input>[0]) {
    const id=useId();
    return <div style={{fontFamily:'system-ui, sans-serif'}}>
      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:6}}>
        <label htmlFor={id} style={{fontWeight:600}}>Kennung *</label>
        <Help label="Kennung" text="Die Kennung bestimmt die Projektadresse und verbindet das Projekt mit anderen Inhalten. Nur beim Anlegen festlegen; eine spätere Änderung verändert die Adresse."/>
      </div>
      <input id={id} type="text" required aria-label="Kennung" autoFocus={props.autoFocus} value={props.value.slug}
        onChange={event=>props.onChange({name:event.target.value,slug:event.target.value})}
        style={{boxSizing:'border-box',width:'100%',padding:'8px 12px',border:'1px solid #7b8797',borderRadius:6,background:'transparent',color:'inherit',font:'inherit'}}/>
    </div>;
  }};
}
