import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { fields } from '@keystatic/core';

type ProjectTab = 'card' | 'screen' | 'story';

const tabs: { id: ProjectTab; label: string }[] = [
  { id: 'card', label: 'Projektkarte' },
  { id: 'screen', label: 'Fernseher & Fernbedienung' },
  { id: 'story', label: 'Projekttext & Galerie' },
];

let activeTab: ProjectTab = 'card';
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
};
const currentTab = () => activeTab;
const serverTab = (): ProjectTab => 'card';
function selectTab(tab: ProjectTab) {
  if (activeTab === tab) return;
  activeTab = tab;
  listeners.forEach(listener => listener());
}
const useTab = () => useSyncExternalStore(subscribe, currentTab, serverTab);

// ---- missing or invalid fields ----
// Keystatic marks the fields it refuses with aria-invalid after "Create"/"Save" was pressed, but many of them sit in
// a hidden tab, so nothing seemed to happen. This collects them with their tab, for a message above the tabs.
type Place = ProjectTab | 'top';
type Problem = { label: string; tab: Place; el: HTMLElement };
const textOf = (ids: string | null) => (ids || '').split(' ').map(id => document.getElementById(id)?.textContent || '').join(' ').trim();
const clean = (text: string) => text.replace(/\*/g, '').replace(/\s+/g, ' ').trim();
function fieldLabel(el: HTMLElement) {
  const own = clean((el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent) || textOf(el.getAttribute('aria-labelledby')) || el.getAttribute('aria-label') || '');
  const group = el.parentElement?.closest('[role="group"][aria-labelledby]');
  const groupLabel = group ? clean(textOf(group.getAttribute('aria-labelledby'))) : '';
  return groupLabel && groupLabel !== own ? `${groupLabel} › ${own || 'Feld'}` : own || groupLabel || 'Feld';
}
// the form rows are siblings; each tab's rows follow its (hidden) section marker
function placeOf(el: HTMLElement, form: HTMLElement): Place {
  const grid = form.querySelector('[data-project-section]')?.parentElement?.parentElement;
  let row: HTMLElement | null = el;
  while (row && row.parentElement !== grid) row = row.parentElement;
  for (let r: Element | null = row; r; r = r.previousElementSibling) {
    const marker = r.querySelector('[data-project-section]');
    if (marker) return marker.getAttribute('data-project-section') as ProjectTab;
  }
  return 'top';
}
function collectProblems(form: HTMLElement): Problem[] {
  const seen = new Set<string>();
  return [...form.querySelectorAll<HTMLElement>('[aria-invalid="true"]')].map(el => ({ el, label: fieldLabel(el), tab: placeOf(el, form) }))
    .filter(p => { const key = p.tab + p.label; if (seen.has(key)) return false; seen.add(key); return true; });
}
const placeName = (tab: Place) => tab === 'top' ? 'Oben' : tabs.find(t => t.id === tab)!.label;

// An empty field adds the tab bar without changing the existing flat YAML data.
export function projectTabsField() {
  const field = fields.empty();
  return { ...field, Input: function ProjectTabs() {
    const active = useTab();
    const nav = useRef<HTMLElement>(null);
    const box = useRef<HTMLDivElement>(null);
    const [problems, setProblems] = useState<Problem[]>([]);
    useEffect(() => { selectTab('card'); }, []);
    useEffect(() => {
      const form = nav.current?.closest('form');
      if (!form) return;
      // the browser's own "please fill in" bubble would stop at the first field; Keystatic checks them all
      form.noValidate = true;
      let timer: ReturnType<typeof setTimeout> | undefined, watching = false;
      const check = (afterSubmit: boolean) => {
        const list = collectProblems(form);
        setProblems(list);
        watching = list.length > 0;
        if (afterSubmit && list.length) requestAnimationFrame(() => box.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
      };
      const onSubmit = () => { clearTimeout(timer); timer = setTimeout(() => check(true), 150); };
      const onEdit = () => { if (!watching) return; clearTimeout(timer); timer = setTimeout(() => check(false), 250); };
      form.addEventListener('submit', onSubmit, true);
      form.addEventListener('input', onEdit, true);
      form.addEventListener('click', onEdit, true);
      return () => { clearTimeout(timer); form.removeEventListener('submit', onSubmit, true); form.removeEventListener('input', onEdit, true); form.removeEventListener('click', onEdit, true); };
    }, []);
    const count = (tab: ProjectTab) => problems.filter(p => p.tab === tab).length;
    const go = (p: Problem) => {
      if (p.tab !== 'top') selectTab(p.tab);
      setTimeout(() => { p.el.scrollIntoView({ block: 'center', behavior: 'smooth' }); p.el.focus({ preventScroll: true }); }, 60);
    };
    return <div>
      {problems.length > 0 && <div ref={box} role="alert" style={{margin:'0 0 14px',padding:'12px 14px',border:'1px solid #e5484d',borderRadius:6,background:'rgba(229,72,77,.12)',fontFamily:'system-ui, sans-serif',fontSize:14,lineHeight:1.45}}>
        <strong>Noch nicht gespeichert: {problems.length === 1 ? 'Ein Feld fehlt oder ist ungültig.' : `${problems.length} Felder fehlen oder sind ungültig.`}</strong>
        <ul style={{margin:'6px 0 0',paddingLeft:18}}>
          {problems.map(p => <li key={p.tab + p.label}><button type="button" onClick={() => go(p)}
            style={{padding:0,border:0,background:'none',color:'inherit',font:'inherit',textDecoration:'underline',cursor:'pointer',textAlign:'left'}}>{placeName(p.tab)}: {p.label}</button></li>)}
        </ul>
      </div>}
      <nav ref={nav} aria-label="Projektformular-Reiter" style={{display:'flex',flexWrap:'wrap',gap:4,borderBottom:'1px solid #7b8797',marginBottom:16}}>
        {tabs.map(({id,label}) => <button key={id} type="button" aria-pressed={active === id} onClick={() => selectTab(id)}
          style={{padding:'10px 14px',border:0,borderBottom:active === id?'3px solid currentColor':'3px solid transparent',background:'transparent',color:'inherit',fontFamily:'system-ui, sans-serif',fontSize:14,fontWeight:active === id?700:400,cursor:'pointer'}}>
          {label}{count(id) > 0 && <span aria-label={`${count(id)} Fehler`} style={{marginLeft:6,padding:'0 6px',borderRadius:9,background:'#e5484d',color:'white',fontSize:12,fontWeight:700}}>{count(id)}</span>}
        </button>)}
      </nav>
    </div>;
  } };
}

// Every section marker sits in the same form grid as its fields. Hide the rows
// until the next marker; their inputs stay mounted and retain unsaved values.
export function projectSectionField(tab: ProjectTab) {
  const field = fields.empty();
  return { ...field, Input: function ProjectSection() {
    const active = useTab() === tab;
    const root = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
      const row = root.current?.parentElement;
      if (!row) return;
      row.style.display = 'none';
      const rows: HTMLElement[] = [];
      let next = row.nextElementSibling;
      while (next && !next.querySelector('[data-project-section]')) {
        rows.push(next as HTMLElement);
        next = next.nextElementSibling;
      }
      rows.forEach(fieldRow => { fieldRow.style.display = active ? '' : 'none'; });
      return () => {
        row.style.display = '';
        rows.forEach(fieldRow => { fieldRow.style.display = ''; });
      };
    }, [active]);
    return <div ref={root} data-project-section={tab} />;
  } };
}
