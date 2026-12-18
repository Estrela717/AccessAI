import {useState} from 'react';
import {Accessibility, ArrowDownUp, ArrowRight, Bookmark, Check, ChevronDown, ChevronRight, CircleHelp, Ear,
  Eye, FileText, ListChecks, MapPin, Search, SlidersHorizontal, TrainFront, Route, Undo2} from 'lucide-react';
import {byId, facility, groups, labels, lines, lookup, nameOf, profiles, railNotice, requestCard, stationLines,
  passNote, stations, transferOptions, transferNames, workAt, type Profile, type RailInput, type Trip} from '../core';
import {Sources, TextTools, TransferIcon, WorkNote, type Announce} from './ui';

export const profileIcons={wheelchair:Accessibility,vision:Eye,hearing:Ear};
export const cityTitle='香港 · 港铁';
function LineBadge({id}:{id:string}){
  return <span className="line-tag" style={{backgroundColor:lines[id].color}}>{lines[id].label}</span>;
}
export function ProfileSwitch({profile,onChange}:{profile:Profile;onChange:(p:Profile)=>void}) {
  return <div className="profile-select" role="group" aria-label="出行需求">
    {(Object.keys(profiles) as Profile[]).map(p=>{
      const Icon=profileIcons[p];
      return <button key={p} aria-pressed={profile===p} onClick={()=>onChange(p)}><Icon/>{profiles[p]}</button>;
    })}
  </div>;
}
export function Endpoints({from,to,onChoose,onSwap}:{
  from:string; to:string; onChoose:(which:'from'|'to')=>void; onSwap:()=>void;
}){
  return <div className="endpoints">
    <div className="field-pair">
      <button aria-label={'选择起点，当前为'+from} onClick={()=>onChoose('from')}><i className="dot"/> <span className="minor">从</span>
        <strong>{from}</strong><ChevronDown/></button>
      <button aria-label={'选择终点，当前为'+to} onClick={()=>onChoose('to')}><i className="dot dest"/> <span className="minor">到</span>
        <strong>{to}</strong><ChevronDown/></button>
    </div>
    <button className="swap icon" type="button" onClick={onSwap} aria-label="互换起点和终点"><ArrowDownUp size={19}/></button>
  </div>;
}
export function Actions({saved,onSave,onOpen,text='查看出行卡'}:{saved:boolean;onSave:()=>void;onOpen:()=>void;text?:string}){
  return <div className="actions">
    <button className="primary" onClick={onOpen}><FileText size={20}/>{text}</button>
    <button className="save" onClick={onSave} aria-pressed={saved} aria-label={saved?'取消收藏行程':'收藏行程'}>
      <Bookmark size={20} fill={saved?'currentColor':'none'}/>{saved?'已收藏':'收藏'}
    </button>
  </div>;
}
export function StationPicker({selected,onSelect}:{selected:string;onSelect:(id:string)=>void}){
  const [query,setQuery]=useState(''),[line,setLine]=useState('');
  const visible=lookup(query).filter(s=>!line||stationLines(s.id).includes(line));
  const favourites=['CEN','YAT','TST','HKU','DIS','ADM','KOT','MOK'];
  const found=query||line?visible:[...visible].sort((a,b)=>(favourites.includes(a.id)?favourites.indexOf(a.id):100)-(favourites.includes(b.id)?favourites.indexOf(b.id):100));
  return <div className="picker modal-pad">
    <label className="search"><Search/><input data-autofocus type="search" placeholder="车站名、英文名或站码" aria-label="搜索车站" value={query}
      onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{
        if(e.key==='Enter'&&!e.nativeEvent.isComposing&&found.length===1){
          e.preventDefault();
          onSelect(found[0].id);
        }
      }}/></label>
    <div className="row spread"><select value={line} aria-label="按线路筛选" onChange={e=>setLine(e.target.value)}>
      <option value="">全部线路</option>{Object.entries(lines).map(([id,l])=><option key={id} value={id}>{l.label}</option>)}</select>
      <span className="minor" role="status">{found.length} 个站点</span>
    </div>
    <div className="choices" key={line+query}>
      {found.map(s=><button key={s.id} onClick={()=>onSelect(s.id)} aria-pressed={s.id===selected}>
        <span><b>{nameOf(s.id)}</b> <small>{s.en} · {s.id}</small></span>
        <span className="line-dots">{stationLines(s.id).map(id=><i key={id} className="swatch" title={lines[id].label} style={{backgroundColor:lines[id].color}}/>)}{s.id===selected&&<Check size={18}/>}</span>
      </button>)}
      {!found.length&&<p>没有匹配项。当前只覆盖港铁 {stations.length} 站，不含机场快线、轻铁和跨站步行换乘。请尝试其他站名或切换线路。</p>}
    </div>
  </div>;
}

export function primaryFacilities(id:string,profile:Profile,transfer=false) {
  const s=byId.get(id)!;
  const wanted=profile==='wheelchair'?(transfer?['AJ8','MJ2','MJ1']:['AJ3','AJ4','AJ1','AJ2','AJ5','AJ8']):groups[profile];
  const rows=wanted.map(k=>facility(s,k)).filter(v=>v!==null);
  const first=rows.find(v=>!v.warning)??rows[0];
  if(!first)return '清单未列出所需设施，请联系站员';
  if(profile==='wheelchair')return first.warning?'电梯有工程公告，请先核实':first.text;
  return rows.slice(0,2).map(v=>v.text).join(' · ');
}
type RailProps={
  input:RailInput; trip:Trip; change:(rail:RailInput)=>void; pick:(which:'from'|'to')=>void;
  station:(id:string)=>void; card:()=>void; saved:boolean; save:()=>void; preferences:()=>void; cities:()=>void; compare:()=>void;
};
export function RailPanel({input,trip,change,pick,station,card,saved,save,preferences,cities,compare}:RailProps) {
  return <>
    <div className="panel-scroll">
      <div className="row spread heading"><h1>行程预检</h1>
        <button className="region choose-city" onClick={cities} aria-label="选择城市服务，当前为香港港铁"><MapPin size={16}/>{cityTitle}<ChevronDown size={15}/></button></div>
      <Endpoints from={nameOf(input.from)+'站'} to={nameOf(input.to)+'站'} onChoose={pick}
        onSwap={()=>change({...input,from:input.to,to:input.from})}/>
      <ProfileSwitch profile={input.profile} onChange={profile=>change({...input,profile})}/>
      <div className="divider"/>
      <div className="row spread summary">
        <h2 aria-live="polite">{trip.count?<><b>{trip.count}</b> 站<span className="dot-sep">·</span>换乘 <b>{trip.transfers}</b> 次</>:'本站设施'}</h2>
        <button className="text-btn" onClick={preferences}><SlidersHorizontal size={16}/>{input.prefer==='transfers'?'少换乘':'少经停'}</button>
      </div>
      {trip.count>0&&<div className="line-sequence">
        {trip.segments.map((s,i)=><span className="row" key={i}>{i>0&&<ArrowRight size={15} aria-label="换乘"/>}<LineBadge id={s.line}/></span>)}
        {(trip.transfers>0||input.avoidTransfer)&&<button className="other-transfer row" onClick={compare}>
          <Route size={16}/>{input.avoidTransfer?'调整换乘':'换乘备选'}</button>}
      </div>}
      {input.avoidTransfer&&<button className="skip-transfer" onClick={compare}>
        <b>不在{nameOf(input.avoidTransfer)}换乘</b><ChevronRight size={16}/>
        <span>{passNote(trip,input.avoidTransfer)}</span></button>}
      {trip.notices.map(w=><WorkNote key={w.station} work={w} compact onOpen={()=>station(w.station)}/>)}
      <ol className="visits">{trip.visits.map((id,i)=>{
        const transfer=i>0&&i<trip.visits.length-1;
        return <li key={id}>
          <button onClick={()=>station(id)}>
            <span className={'route-dot '+(i===0?'first':transfer?'change':'last')}>{transfer?<TransferIcon/>:null}</span>
            <span className="visit-name"><strong>{nameOf(id)}站</strong>
              {transfer&&<small>换乘</small>}
              <span>{primaryFacilities(id,input.profile,transfer)}</span></span>
            <ChevronRight size={18} aria-label="查看设施"/>
          </button>
        </li>;
      })}</ol>
      <p className="fineprint"><CircleHelp size={15}/>港铁开放数据 · 设备状态请向站方核实</p>
    </div>
    <Actions saved={saved} onSave={save} onOpen={card}/>
  </>;
}

export function StationDetail({id,input,onChange,notify}:{id:string;input:RailInput;onChange:(rail:RailInput)=>void;notify:Announce}){
  const station=byId.get(id)!;
  const [profile,setProfile]=useState(input.profile);
  const [filter,setFilter]=useState('');
  const work=workAt(id);
  const filterKeys=filter==='mobility'?groups.wheelchair.filter(k=>k.startsWith('AJ')):filter==='toilet'?['MJ4','MJ5','MJ6']:filter==='service'?['MJ1','MJ2','MJ3','MJ7','MJ8']:groups[profile];
  const records=filterKeys.map(key=>facility(station,key)).filter(v=>v!==null);
  const absent=filterKeys.filter(k=>!Object.hasOwn(station.yes,k));
  const text=[nameOf(id)+'站',work?work.scope+'有工程，使用前务必核实。':'',...records.map(r=>r.text),railNotice].filter(Boolean).join('。');
  return <div className="modal-pad reading">
    <div className="row wrap">{stationLines(id).map(l=><LineBadge id={l} key={l}/>)}<span className="minor">{station.en} · {id}</span></div>
    {work&&<WorkNote work={work}/>}
    <ProfileSwitch profile={profile} onChange={p=>{setProfile(p);setFilter('')}}/>
    {profile==='wheelchair'&&<div className="pills row wrap">
      {[['','全部'],['mobility','出入口与电梯'],['toilet','洗手间'],['service','站内协助']].map(([v,label])=>
        <button key={v} aria-pressed={filter===v} onClick={()=>setFilter(v)}>{label}</button>)}
    </div>}
    <ul className="facility-list">{records.map(r=><li key={r.key} className={r.warning?'warning':''}>
      <span>{labels[r.key]} {r.warning&&<b>请核实工程</b>}</span>
      <strong>{r.info||'清单有记录'}</strong>
      <small>{station.number} / {r.key} · {r.raw}</small>
    </li>)}</ul>
    {!records.length&&<p>当前类别没有查到肯定记录。请联系站员确认实际安排。</p>}
    {absent.length>0&&<details><summary>未查到肯定记录的设施（{absent.length}）</summary>
      <p>{absent.map(k=>labels[k]).join('、')}。公开清单可能有变化，请向站方核实。</p></details>}
    <TextTools text={text} notify={notify}/>
    <Sources id={id}/>
    <div className="row even"><button className="soft" onClick={()=>onChange({...input,from:id})}>设为起点</button>
      <button className="primary" onClick={()=>onChange({...input,to:id})}>设为终点</button></div>
  </div>;
}

export function TransferDialog({input,trip,change}:{input:RailInput;trip:Trip;change:(r:RailInput)=>void}){
  const options=transferOptions(input);
  const restore={...input,avoidTransfer:undefined};
  const current=input.avoidTransfer;
  return <div className="modal-pad reading transfer-choices">
    <h3>{nameOf(input.from)}站 → {nameOf(input.to)}站</h3>
    <p>当前共 {trip.count} 站，{trip.transfers?'在'+transferNames(trip)+'换乘':'无需换乘'}。一次比较一个换乘限制，列车仍可能经停。</p>
    {current?<div className="transfer-plan">
      <h3>已设置不在{nameOf(current)}换乘</h3><p>{passNote(trip,current)}</p>
      <button className="soft" onClick={()=>change(restore)}><Undo2/>解除换乘限制</button>
    </div>:options.map(({id,rail,trip:other,change:info})=>
      <section className="transfer-plan" key={id}>
        <h3>不在{nameOf(id)}换乘</h3>
        {other?<><div className="transfer-table">
          <span>改在<strong>{transferNames(other)}</strong></span>
          <span>经停<strong>{other.count} 站</strong></span>
          <span>换乘<strong>{other.transfers} 次</strong></span>
        </div>
        <p>{info}</p>
        {other.visits.slice(1,-1).map(stop=><p key={stop}><strong>{nameOf(stop)}站</strong> · {primaryFacilities(stop,input.profile,true)}</p>)}
        {other.notices.map(w=><WorkNote key={w.station} work={w}/>)}
        <button className="primary" onClick={()=>change(rail)}><Check/>改在{transferNames(other)}换乘</button></>:
          <p>{info}</p>}
      </section>)}
    <p className="minor">比较仅基于公开站序。站内步行距离、换乘通道、电梯状态及班次均需向站方确认。若整站封闭，请遵照运营公告。</p>
    <Sources/>
  </div>;
}
export function TripCard({input,trip,notify}:{input:RailInput;trip:Trip;notify:Announce}){
  const [help,setHelp]=useState(false);
  const [verified,setVerified]=useState<number[]>([]);
  const checklist=['已确认进出站电梯及替代通道',...(trip.transfers?['已向站方核实换乘路线']:[]),
    input.profile==='wheelchair'?'已询问上下车折板与站台间隙':input.profile==='vision'?'已确认站员引导安排':'已准备好文字沟通方式'];
  const card=requestCard(input,trip);
  const steps=trip.segments.map(s=>nameOf(s.stops[0])+'站乘'+lines[s.line].label+'，往'+nameOf(s.direction)+'方向，经过 '+(s.stops.length-1)+' 站，到'+nameOf(s.stops.at(-1)!)+'站下车。');
  const constraint=input.avoidTransfer?'不在'+nameOf(input.avoidTransfer)+'换乘。'+passNote(trip,input.avoidTransfer):'';
  const brief=[profiles[input.profile]+' · 行程预检',constraint,...steps,...trip.visits.map((id,i)=>nameOf(id)+'站，'+primaryFacilities(id,input.profile,i>0&&i<trip.visits.length-1)),
    ...trip.notices.map(w=>w.scope+'有工程计划，请先联系站方。'),railNotice].join('\n');
  return <div className="modal-pad reading trip-card">
    <div className="pills tabs row even"><button aria-pressed={!help} onClick={()=>setHelp(false)}>行程清单</button>
      <button aria-pressed={help} onClick={()=>setHelp(true)}>给站员看</button></div>
    {help?<><div className="show-card">{card}</div><TextTools text={card} notify={notify} printable/></>:
      <>
        <h3><TrainFront/>{nameOf(input.from)}站 {trip.count>0&&<>至 {nameOf(input.to)}站</>}</h3>
        {constraint&&<p>{constraint}</p>}
        {trip.notices.map(w=><WorkNote key={w.station} work={w}/>)}
        <ol className="directions">{steps.map(s=><li key={s}>{s}</li>)}</ol>
        <ul className="facts">{trip.visits.map((id,i)=><li key={id}><b>{nameOf(id)}站</b> {primaryFacilities(id,input.profile,i>0&&i<trip.visits.length-1)}</li>)}</ul>
        <h3><ListChecks/>出发前自查 <small>{verified.length} / {checklist.length}</small></h3>
        <div className="checks">{checklist.map((s,i)=><label key={i}><input type="checkbox" checked={verified.includes(i)}
          onChange={e=>setVerified(e.target.checked?[...verified,i]:verified.filter(x=>x!==i))}/>{s}</label>)}</div>
        <p className="minor">勾选结果仅作本次个人备忘，关闭卡片后清除。</p>
        <TextTools text={brief} notify={notify} printable/>
        <Sources/>
      </>}
  </div>;
}
