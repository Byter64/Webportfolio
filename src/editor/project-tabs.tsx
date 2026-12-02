import React, { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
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

// An empty field adds the tab bar without changing the existing flat YAML data.
export function projectTabsField() {
  const field = fields.empty();
  return { ...field, Input: function ProjectTabs() {
    const active = useTab();
    useEffect(() => { selectTab('card'); }, []);
    return <nav aria-label="Projektformular-Reiter" style={{display:'flex',flexWrap:'wrap',gap:4,borderBottom:'1px solid #7b8797',marginBottom:16}}>
      {tabs.map(({id,label}) => <button key={id} type="button" aria-pressed={active === id} onClick={() => selectTab(id)}
        style={{padding:'10px 14px',border:0,borderBottom:active === id?'3px solid currentColor':'3px solid transparent',background:'transparent',color:'inherit',fontFamily:'system-ui, sans-serif',fontSize:14,fontWeight:active === id?700:400,cursor:'pointer'}}>{label}</button>)}
    </nav>;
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
