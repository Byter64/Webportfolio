import React, { useEffect, useId, useRef, useState } from 'react';
import { fields, type PreviewProps } from '@keystatic/core';
import { publicAssetUrl, type MediaPreview } from '../lib/media-preview';
import { EditorLink } from './EditorLink';
import {mediaFormat,mediaTypeLabel,unsupportedMedia} from '../lib/media-file';
import {Help} from './field-help';

// The config is loaded once by the Keystatic browser app, including list screens.
// Reader imports run in Node and must never install browser navigation handlers.
if (typeof window !== 'undefined') void import('./navigation');

const frame: React.CSSProperties = { width: '100%', maxHeight: 300, objectFit: 'contain', background: '#17202b', borderRadius: 6 };
const buttonStyle: React.CSSProperties = { padding: '8px 12px', color: 'inherit', background: 'transparent', border: '1px solid #7b8797', borderRadius: 6, cursor: 'pointer', font: 'inherit' };
const textStyle: React.CSSProperties = {fontFamily:'system-ui, sans-serif', lineHeight:1.5, color:'inherit'};

function Preview({media, thumbnail = false}: {media: MediaPreview; thumbnail?: boolean}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [media.url]);
  if (!media.url || failed) return <span role="status">Keine Vorschau verfügbar</span>;
  const style = {...frame, height: thumbnail ? 110 : undefined};
  if (media.kind === 'pdf') return <div style={{padding: 16}}>
    <span aria-hidden="true" style={{fontSize: 32}}>▤</span> PDF
    {!thumbnail && <p><a href={media.url} style={{color:'inherit'}} target="_blank" rel="noopener noreferrer">PDF öffnen</a></p>}
  </div>;
  if (media.kind === 'video' && !thumbnail) return <video style={style} src={media.url} controls preload="none" onError={() => setFailed(true)} aria-label={media.alt} />;
  if (media.kind === 'video') return <div style={{position:'relative'}}>
    <video src={media.url} muted playsInline preload="metadata" style={style} aria-label={media.alt}
      onLoadedMetadata={e=>{const video=e.currentTarget;if(Number.isFinite(video.duration)&&video.duration>0)video.currentTime=Math.min(.1,video.duration/2);}}
      onError={()=>setFailed(true)} />
    <span style={{position:'absolute',bottom:8,left:8,background:'#17202b',color:'white',padding:'2px 6px'}}>▶ Video</span>
  </div>;
  const url = media.url;
  return <div style={{position:'relative'}}>
    {url ? <img src={url} alt={media.alt} loading="lazy" style={style} onError={() => setFailed(true)} /> : <span>Video ohne Vorschaubild</span>}
  </div>;
}

function useMedia() {
  const [items, setItems] = useState<MediaPreview[]>([]);
  const [state, setState] = useState('loading');
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setState('loading');
    fetch('/api/editor-media', {signal: controller.signal, cache: 'no-store'})
      .then(response => { if (!response.ok) throw Error(); return response.json(); })
      .then(data => {setItems(data); setState('ready');})
      .catch(() => {if (!controller.signal.aborted) setState('error');});
    return () => controller.abort();
  }, [version]);
  return {items, state, refresh: () => setVersion(v => v + 1)};
}

function Library({items, onSelect, selected}: {items: MediaPreview[]; onSelect?: (id:string) => void; selected?: string}) {
  const [query, setQuery] = useState('');
  const matching = items.filter(m => `${m.id} ${m.name || ''} ${m.alt} ${m.kind}`.toLocaleLowerCase('de').includes(query.toLocaleLowerCase('de')));
  return <div>
    <label style={{display:'block', marginBottom:16}}>Medien suchen
      <input type="search" value={query} onChange={e => setQuery(e.target.value)} style={{...buttonStyle, width:'100%', boxSizing:'border-box', display:'block', marginTop:6}} />
    </label>
    {!matching.length && <p>Keine passenden Medien gefunden.</p>}
    <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(150px, 1fr))', gap:12}}>
      {matching.map(media => {
        const content = <><Preview media={media} thumbnail /><span style={{display:'block', overflowWrap:'anywhere', padding:8}}>{media.name || media.id}</span></>;
        return onSelect
          ? <button type="button" key={media.id} style={buttonStyle} aria-label={`${media.id} auswählen`} aria-pressed={selected === media.id} onClick={() => onSelect(media.id)}>{content}</button>
          : <EditorLink key={media.id} href={`/keystatic/collection/media/item/${encodeURIComponent(media.id)}`} style={{...buttonStyle, textDecoration:'none'}} aria-label={`${media.id} bearbeiten`}>{content}</EditorLink>;
      })}
    </div>
  </div>;
}

function Loading({state}: {state:string}) {
  return state === 'loading' ? <p role="status">Medien werden geladen …</p> : state === 'error' ? <p role="alert">Medien konnten nicht geladen werden. Bitte erneut laden.</p> : null;
}

export function mediaLibraryField() {
  const field = fields.empty();
  return {...field, Input: function MediaLibrary() {
    const {items, state, refresh} = useMedia();
    return <section aria-label="Medienübersicht" style={textStyle}>
      <p>Medium anhand der Vorschau auswählen, um es zu bearbeiten.</p>
      <p><EditorLink href="/keystatic/collection/media/create" style={{color:'inherit'}}>Neues Medium hinzufügen</EditorLink></p>
      <button type="button" style={{...buttonStyle, marginBottom:16}} onClick={refresh}>Medien neu laden</button>
      <Loading state={state} />
      {state === 'ready' && <Library items={items} />}
    </section>;
  }};
}

const kindNames: Record<string, string> = {image: 'Bilder', video: 'Videos', pdf: 'PDFs'};
// a field can share its current choice (e.g. the hero) with a display elsewhere in the same form
const shared = new Map<string, string | null>();
const sharedListeners = new Set<() => void>();
function share(name: string, value: string | null) {
  if (shared.get(name) === value) return;
  shared.set(name, value);
  sharedListeners.forEach(listener => listener());
}
function useShared(name: string) {
  const [value, setValue] = useState<string | null>(shared.get(name) ?? null);
  useEffect(() => {
    const update = () => setValue(shared.get(name) ?? null);
    sharedListeners.add(update);
    update();
    return () => { sharedListeners.delete(update); };
  }, [name]);
  return value;
}
// the very first choice in a field of a new entry, for another field to take over (cover -> hero)
const firstChoice = new EventTarget();
type RelationshipOptions = {
  shareAs?: string;     // share the current choice under this name (see useShared)
  takeFirstOf?: string; // new entry: take over the first choice made in that shared field, if this one is still empty
};
// required: Keystatic refuses to save without a choice, and the field says so (the project page needs cover and hero)
export function mediaRelationship(label:string, allowedKinds?: MediaPreview['kind'][], required = false, options: string | RelationshipOptions = {}) {
  const {shareAs, takeFirstOf} = typeof options === 'string' ? {shareAs: options, takeFirstOf: undefined} : options;
  const field = fields.relationship({label, collection:'media', validation: {isRequired: required}});
  const Input = field.Input;
  return {...field, Input: function MediaRelationship(props: Parameters<typeof Input>[0]) {
    const {items, state, refresh} = useMedia();
    const [open, setOpen] = useState(false);
    const pickerId = useId();
    const panelId = useId();
    const selected = items.find(m => m.id === props.value);
    const missing = required && !props.value && props.forceValidation;
    useEffect(() => { if (shareAs) share(shareAs, props.value ?? null); }, [props.value]);
    // announce the first choice made in a new entry (once; a choice restored from a draft does not count)
    const previous = useRef(props.value ?? null), announced = useRef(false);
    useEffect(() => {
      const before = previous.current;
      previous.current = props.value ?? null;
      if (!shareAs || announced.current || before || !props.value || !location.pathname.endsWith('/create')) return;
      announced.current = true;
      firstChoice.dispatchEvent(new CustomEvent(shareAs, {detail: props.value}));
    }, [props.value]);
    // take over that first choice while this field is still empty; say so until it is changed
    const latest = useRef(props);
    latest.current = props;
    const [takenOver, setTakenOver] = useState<string | null>(null);
    useEffect(() => {
      if (!takeFirstOf) return;
      const take = (event: Event) => {
        const id = (event as CustomEvent<string>).detail;
        if (latest.current.value) return;
        latest.current.onChange(id);
        setTakenOver(id);
      };
      firstChoice.addEventListener(takeFirstOf, take);
      return () => firstChoice.removeEventListener(takeFirstOf, take);
    }, []);
    return <div style={textStyle}>
      <label htmlFor={pickerId} data-media-field={shareAs} style={{display:'block',fontWeight:600,marginBottom:8}}>{label}{required && ' *'}</label>
      {props.value && <div style={{maxWidth:420,marginBottom:8}}>
        <div style={{overflowWrap:'anywhere',marginBottom:8}}>Ausgewählt: {selected?.name || props.value}</div>
        {selected && <div data-media-preview={selected.id}><Preview media={selected} /></div>}
      </div>}
      {selected && allowedKinds && !allowedKinds.includes(selected.kind) && <p role="alert">Für dieses Feld sind nur {allowedKinds.map(k => kindNames[k] || k).join(' und ')} erlaubt.</p>}
      {props.value && state === 'ready' && !selected && <p role="status">Das ausgewählte Medium wurde entfernt.</p>}
      {takenOver && takenOver === props.value && <p role="status" style={{margin:'0 0 8px',opacity:.85}}>Vom Coverbild übernommen. Du kannst es jederzeit ändern.</p>}
      <button id={pickerId} type="button" style={missing ? {...buttonStyle, borderColor:'#e5484d'} : buttonStyle} autoFocus={props.autoFocus} aria-expanded={open} aria-controls={panelId}
        aria-invalid={missing || undefined} aria-describedby={missing ? pickerId + '-error' : undefined}
        onClick={() => {if (!open) refresh(); setOpen(!open);}}>{open ? 'Auswahl schließen' : props.value ? 'Anderes Medium auswählen' : 'Medium auswählen'}</button>
      {missing && <p id={pickerId + '-error'} role="alert" style={{margin:'6px 0 0',color:'#ff6369'}}>Bitte ein Medium auswählen.</p>}
      {open && <div id={panelId} style={{marginTop:16}}>
        {props.value && <button type="button" style={{...buttonStyle,marginBottom:12}} onClick={() => {props.onChange(null); setOpen(false);}}>Auswahl entfernen</button>}
        <Loading state={state} />
        {state === 'ready' && <Library items={allowedKinds ? items.filter(item => allowedKinds.includes(item.kind)) : items} selected={props.value} onSelect={id => {props.onChange(id); setOpen(false);}} />}
      </div>}
    </div>;
  }};
}

export function mediaFileField() {
  const existing=fields.pathReference({label:'Datei',pattern:'public/assets/**/*',validation:{isRequired:true}});
  const upload=fields.file({label:'Datei',directory:'public/assets/media',publicPath:'/assets/media/',validation:{isRequired:true}});
  // Retain the on-disk references to existing assets. This storage detail is
  // deliberately absent from the form; selecting a replacement supplies bytes.
  const field=fields.conditional(fields.select({label:'Datei',options:[{label:'existing',value:'existing'},{label:'upload',value:'upload'}],defaultValue:'upload'}),{
    existing:{...existing,validate(value:Parameters<typeof existing.validate>[0]){const result=existing.validate(value);if(!mediaFormat(result))throw new Error(unsupportedMedia);return result;}},
    upload:{...upload,validate(value:Parameters<typeof upload.validate>[0]){const result=upload.validate(value);if(!mediaFormat(result.extension))throw new Error(unsupportedMedia);return result;}},
  });
  return {...field,Input:function MediaFile(props:PreviewProps<typeof field>&{forceValidation?:boolean;autoFocus?:boolean}) {
    const input=useRef<HTMLInputElement>(null);
    const id=useId();
    const [objectUrl,setObjectUrl]=useState('');
    const [readError,setReadError]=useState('');
    const file=props.discriminant==='upload'?props.value.value:null;
    const path=props.discriminant==='existing'?publicAssetUrl(props.value.value):'';
    const format=mediaFormat(file?.extension||path);
    const filename=file?.filename||path.split('/').pop()||'';
    const url=path||objectUrl;
    const hasFile=Boolean(file||path);
    const error=readError||(hasFile&&!format?unsupportedMedia:props.forceValidation&&!hasFile?'Bitte eine Datei auswählen.':'');
    useEffect(()=>{
      if(!file||!format){setObjectUrl('');return;}
      const url=URL.createObjectURL(new Blob([new Uint8Array(file.data)],{type:format.mime}));
      setObjectUrl(url);
      return ()=>URL.revokeObjectURL(url);
    },[file,format?.mime]);
    return <div style={textStyle}>
      <div style={{display:'flex',alignItems:'center',gap:8,marginBottom:8}}>
        <label htmlFor={id} style={{fontWeight:600}}>Datei</label>
        <Help label="Datei" text="Ein Medium enthält genau eine Datei. Wähle ein Bild, Video oder PDF von deinem Computer. Der Dateityp wird automatisch erkannt. Eine neue Auswahl ersetzt die Datei dieses Mediums beim Speichern. Gemeinsam verwendete Originaldateien bleiben erhalten."/>
      </div>
      <input ref={input} id={id} type="file" style={{display:'none'}} aria-describedby={error?id+'-error':undefined}
        onChange={async event=>{
          const selected=event.currentTarget.files?.[0];
          event.currentTarget.value='';
          if(!selected)return;
          setReadError('');
          try {
            const dot=selected.name.lastIndexOf('.');
            props.onChange('upload',{data:new Uint8Array(await selected.arrayBuffer()),filename:selected.name,extension:dot<0?'':selected.name.slice(dot)});
          } catch {setReadError('Die Datei konnte nicht gelesen werden. Bitte erneut auswählen.');}
        }}/>
      <button type="button" style={buttonStyle} autoFocus={props.autoFocus} onClick={()=>input.current?.click()}>{hasFile?'Datei ersetzen':'Datei auswählen'}</button>
      <span style={{marginLeft:12,overflowWrap:'anywhere'}}>{filename||'Keine Datei ausgewählt'}</span>
      {format&&<p role="status">Erkannter Dateityp: {mediaTypeLabel(format.kind)}</p>}
      {error&&<p role="alert" id={id+'-error'}>{error}</p>}
      {url&&format&&<div data-file-preview={url}><Preview media={{id:url,url,kind:format.kind,alt:'Vorschau der ausgewählten Datei'}}/></div>}
    </div>;
  }};
}

// A picture or video inside the body text: how the "Bild oder Video" block looks in the text editor (a small preview,
// the caption and where it stands). The real figure is drawn by the site (content.ts, .fig in global.css).
const placeLabel: Record<string, string> = {breit: 'breit über den Text', rechts: 'rechts neben dem Text', links: 'links neben dem Text'};
export function MediaBlockView({value}: {value: {media: string | null; caption: string; layout: string}}) {
  const {items, state} = useMedia();
  const selected = items.find(m => m.id === value.media);
  return <div style={{...textStyle, display:'flex', gap:12, alignItems:'center', padding:8, border:'1px dashed #7b8797', borderRadius:6}}>
    <div style={{width:160, flex:'none'}}>
      {selected ? <Preview media={selected} thumbnail /> : <span role="status">{!value.media ? 'Noch kein Medium ausgewählt' : state === 'ready' ? 'Medium nicht gefunden' : 'Lädt …'}</span>}
    </div>
    <div style={{minWidth:0}}>
      <div style={{fontWeight:600, overflowWrap:'anywhere'}}>{selected?.name || value.media || 'Bild oder Video'}</div>
      <div style={{opacity:.75}}>{placeLabel[value.layout] || value.layout}</div>
      {value.caption && <div style={{fontStyle:'italic', overflowWrap:'anywhere'}}>{value.caption}</div>}
    </div>
  </div>;
}

// Channel 1 of the TV always shows the hero: no choice of its own, just what is on it and where to change it
export function heroChannelField() {
  const field = fields.empty();
  return {...field, Input: function HeroChannel() {
    const hero = useShared('hero');
    const {items, state} = useMedia();
    const selected = items.find(m => m.id === hero);
    const toHero = () => {
      const label = document.querySelector<HTMLElement>('[data-media-field="hero"]');
      label?.scrollIntoView({block:'center', behavior:'smooth'});
      document.getElementById(label?.getAttribute('for') || '')?.focus({preventScroll:true});
    };
    return <div style={textStyle}>
      <div style={{fontWeight:600, marginBottom:8}}>Kanal 1: das Hero</div>
      <div style={{display:'flex', gap:12, alignItems:'center', flexWrap:'wrap'}}>
        <div style={{width:200, flex:'none'}}>
          {selected ? <Preview media={selected} thumbnail /> : <span role="status">{!hero ? 'Noch kein Hero ausgewählt' : state === 'ready' ? 'Hero-Medium nicht gefunden' : 'Lädt …'}</span>}
        </div>
        <div style={{minWidth:0, flex:'1 1 220px'}}>
          <p style={{margin:'0 0 8px'}}>Kanal 1 zeigt im Fernseher immer das Hero-Medium{selected ? <> (<span style={{overflowWrap:'anywhere'}}>{selected.name || selected.id}</span>)</> : ''}. Ändern kannst du es im Feld „Hero (Bild oder Video)“ weiter oben in diesem Reiter.</p>
          <button type="button" style={buttonStyle} onClick={toHero}>Zum Hero-Feld</button>
        </div>
      </div>
    </div>;
  }};
}
