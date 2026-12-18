import {useEffect,useLayoutEffect,useId,useRef,useState,type ReactNode} from 'react';
import {AlertTriangle, ArrowRightLeft, Check, ChevronRight, Copy, ExternalLink, Pause, Printer, Volume2, X} from 'lucide-react';
import {byId, checked, credit, directoryUrl, nameOf, stationUrl, worksUrl, type Proof, type Work} from '../core';

export type Announce=(msg:string)=>void;
export type ModalProps={title:string; onClose:()=>void;children:ReactNode;wide?:boolean;kind?:string};
export function Dialog({title,onClose,children,wide,kind=''}:ModalProps){
  const ref=useRef<HTMLDialogElement>(null);
  const heading=useId();
  useLayoutEffect(()=>{
    const el=ref.current!;
    const opener=document.activeElement;
    el.showModal();
    const prev=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const field=el.querySelector<HTMLElement>('[data-autofocus]');
    if(field&&!matchMedia('(max-width:740px)').matches)field.focus();
    return ()=>{
      el.close();document.body.style.overflow=prev;
      if(opener instanceof HTMLElement && opener.isConnected)opener.focus({preventScroll:true});
    };
  },[]);
  return <dialog aria-labelledby={heading} ref={ref} className={(wide?'wide ':'')+kind}
    onCancel={e=>{e.preventDefault();onClose()}}
    onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
    <div className="modal-body">
      <header className="modal-head"><h2 id={heading}>{title}</h2>
        <button type="button" className="icon" aria-label="关闭" onClick={onClose}><X/></button></header>
      {children}
    </div>
  </dialog>;
}
export function External({href,children}:{href:string;children:ReactNode}){
  return <a href={href} target="_blank" rel="noreferrer" className="external">{children}<ExternalLink size={15} aria-label="新窗口打开"/></a>;
}
export function WorkNote({work,compact,onOpen}:{work:Work;compact?:boolean;onOpen?:()=>void}){
  const short=<><AlertTriangle size={19}/><span><strong>{nameOf(work.station)}站 · 电梯工程</strong>
    <span>{work.scope}有停用公告，请核实。</span></span></>;
  if(compact&&onOpen)return <button type="button" className="work-note compact" onClick={onOpen}>
    {short}<ChevronRight size={18}/></button>;
  return <div className="work-note">
    <div>{short}</div>
    <p>公告计划从 {work.start} 至 {work.expected}，可能调整。仅涉及公告所列设备。</p>
    <div className="row wrap"><External href={worksUrl}>港铁工程公告</External>
      <a className="external" href={'tel:+852'+work.phone.replace(/\s/g,'')}>站方协助 +852 {work.phone}</a></div>
  </div>;
}
export function Sources({id}:{id?:string}){
  const s=id&&byId.get(id);
  return <footer className="data-footer">
    <div className="row wrap">
      {s&&<External href={stationUrl(s)}>港铁 · {nameOf(s.id)}站</External>}
      <External href={directoryUrl}>开放数据</External>
      <External href={worksUrl}>电梯工程</External>
    </div>
    <p>{credit}。资料获取于 {checked}，均为静态快照。设备运行、进出站与换乘条件请向运营方核实。</p>
  </footer>;
}
export function Citations({items,retrieval}:{items:Proof[];retrieval?:string}){
  return items.length?<details className="citation"><summary>查阅 {items.length} 条依据</summary>
    {retrieval&&<p className="minor">检索条件 · {retrieval}</p>}
    <ul>{items.map(i=><li key={i.id}><External href={i.url}>{i.label}</External><p>{i.text}</p>
      <small>{i.id} · {i.checked}{i.warning?' · 注意工程公告':''}</small></li>)}</ul>
  </details>:null;
}
export function TransferIcon(){return <ArrowRightLeft size={15}/>}
export function Speak({text,notify}:{text:string;notify:Announce}) {
  const [active,setActive]=useState(false);
  const current=useRef<SpeechSynthesisUtterance|null>(null);
  useEffect(()=>{
    setActive(false);
    return ()=>{if(current.current){current.current=null;window.speechSynthesis?.cancel()}};
  },[text]);
  function speak(){
    if(!('speechSynthesis' in window))return notify('此浏览器无法朗读，可复制文字使用系统朗读。');
    window.speechSynthesis.cancel();
    if(active){setActive(false);current.current=null;return}
    const item = new SpeechSynthesisUtterance(text);
    current.current=item;item.lang='zh-CN';item.rate=.94;
    const voices=window.speechSynthesis.getVoices().filter(v=>/^zh[-_]/i.test(v.lang));
    const voice=voices.find(v=>/xiaoxiao|tingting|huihui/i.test(v.name))||voices.find(v=>v.lang==='zh-CN');
    if(voice)item.voice=voice;
    item.onend=()=>{if(current.current===item){current.current=null;setActive(false)}};
    item.onerror=e=>{if(current.current===item){current.current=null;setActive(false);if(!['canceled','interrupted'].includes(e.error))notify('当前设备没有可用的中文语音，可复制文字。')}};
    setActive(true);window.speechSynthesis.speak(item);
  }
  return <button type="button" className="soft" onClick={speak}>{active?<Pause/>:<Volume2/>}{active?'停止':'朗读'}</button>;
}
export async function copyText(text:string){
  try{await navigator.clipboard.writeText(text);return true}catch{
    const area=document.createElement('textarea');
    area.setAttribute('readonly','');area.value=text;
    const prev=document.activeElement as HTMLElement|null;
    const parent=document.querySelector('dialog[open]')||document.body;
    area.style.cssText='position:fixed;left:0;top:0;opacity:0';parent.append(area);area.select();
    let success=false;try{success=document.execCommand('copy')}catch{/* manual selection remains possible */}
    area.remove();prev?.focus();return success;
  }
}
export function TextTools({text,notify,printable=false}:{text:string;notify:Announce;printable?:boolean}){
  const [copied,setCopied]=useState(false);
  return <div className="row wrap text-tools">
    <Speak text={text} notify={notify}/>
    <button type="button" className="soft" onClick={async()=>{
      const ok=await copyText(text);
      if(ok){setCopied(true);window.setTimeout(()=>setCopied(false),1800)}
      notify(ok?'文字已复制':'复制权限未开启，可长按选取文字。');
    }}>{copied?<Check/>:<Copy/>}{copied?'已复制':'复制文字'}</button>
    {printable&&<button type="button" onClick={()=>window.print()} className="soft"><Printer/>打印</button>}
  </div>;
}
