import React, {useEffect, useLayoutEffect, useId, useRef, useState} from 'react';

export function Help({label, text}: {label:string; text:string}) {
  const [open,setOpen]=useState(false);
  const id=useId();
  const container=useRef<HTMLSpanElement>(null);
  const tooltip=useRef<HTMLSpanElement>(null);
  const [popup,setPopup]=useState<{left:number;top:number;width:number}|null>(null);
  useLayoutEffect(()=>{
    if(!open)return;
    const place=()=>{
      const rect=container.current?.getBoundingClientRect();
      if(!rect)return;
      const width=Math.min(300,window.innerWidth-40);
      const height=tooltip.current?.offsetHeight||0;
      const top=rect.bottom+6+height>window.innerHeight?Math.max(8,rect.top-height-6):rect.bottom+6;
      setPopup({left:Math.max(8,Math.min(rect.left,window.innerWidth-width-32)),top,width});
    };
    place();window.addEventListener('resize',place);window.addEventListener('scroll',place,true);
    return ()=>{window.removeEventListener('resize',place);window.removeEventListener('scroll',place,true);};
  },[open,popup?.width]);
  useEffect(()=>{
    if(!open)return;
    const outside=(event:PointerEvent)=>{if(event.target instanceof Node&&!container.current?.contains(event.target))setOpen(false);};
    document.addEventListener('pointerdown',outside);
    return ()=>document.removeEventListener('pointerdown',outside);
  },[open]);
  return <span ref={container} style={{display:'inline-flex',position:'relative',fontFamily:'system-ui, sans-serif'}} onMouseEnter={()=>setOpen(true)} onMouseLeave={e=>{if(!e.currentTarget.contains(document.activeElement))setOpen(false);}}>
    <button type="button" aria-label={`Hilfe zu ${label}`} aria-describedby={open?id:undefined}
      onFocus={()=>setOpen(true)} onBlur={()=>setOpen(false)} onClick={()=>setOpen(true)} onKeyDown={e=>{if(e.key==='Escape')setOpen(false);}}
      style={{color:'inherit',background:'transparent',border:'1px solid #7b8797',borderRadius:'50%',width:20,height:20,padding:0,cursor:'help',font:'inherit',fontSize:13}}>?</button>
    {open && popup && <span ref={tooltip} id={id} role="tooltip" style={{display:'block',position:'fixed',...popup,maxHeight:'calc(100vh - 16px)',overflowY:'auto',boxSizing:'border-box',zIndex:10,padding:12,border:'1px solid #7b8797',borderRadius:6,background:'#17202b',color:'white',fontSize:14,fontWeight:400,lineHeight:1.5,boxShadow:'0 3px 12px #0004'}}>{text}</span>}
  </span>;
}

/** Keep Keystatic's native controls and label associations intact. Anchor the
 * separate help button to the label text, without nesting a button in a label. */
export function withHelp<T extends {Input:(props:any)=>React.ReactElement|null}>(field:T,label:string,text:string):T {
  const Input=field.Input;
  return {...field,Input:function HelpField(props:any) {
    const root=useRef<HTMLDivElement>(null);
    const [position,setPosition]=useState<{left:number;top:number}|null>(null);
    useLayoutEffect(()=>{
      const wrapper=root.current;
      if(!wrapper)return;
      const labels=Array.from(wrapper.querySelectorAll('label'));
      const title=labels.find(e=>e.textContent?.trim().startsWith(label))||labels[0];
      if(!title)return;
      const place=()=>{
        const nodes=document.createTreeWalker(title,NodeFilter.SHOW_TEXT);
        let last:Node|null=null;
        while(nodes.nextNode()) {
          const node=nodes.currentNode;
          if(node.textContent?.trim()&&!node.parentElement?.closest('[aria-hidden="true"]'))last=node;
        }
        if(!last)return;
        const range=document.createRange();range.selectNodeContents(last);
        const rect=range.getBoundingClientRect(),base=wrapper.getBoundingClientRect();
        setPosition({left:rect.right-base.left+8,top:rect.top-base.top+(rect.height-20)/2});
      };
      place();
      const observer=new ResizeObserver(place);observer.observe(wrapper);observer.observe(title);
      return ()=>observer.disconnect();
    },[]);
    return <div ref={root} style={{position:'relative'}}><Input {...props}/>
      {position&&<span style={{position:'absolute',...position}}><Help label={label} text={text}/></span>}
    </div>;
  }};
}
