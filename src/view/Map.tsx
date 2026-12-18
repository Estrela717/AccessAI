import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {AlertTriangle, ArrowRightLeft, Building2, CircleParking, Cross, FerrisWheel, Landmark,
  Layers, List, LocateFixed, MapIcon, Minus, Plus, Sailboat, Ship, Trees, University, X, type LucideIcon} from 'lucide-react';
import {Harbor, Neighborhood, geography, type XY} from './MapArt';
import {edges, instruction, lines, nameOf, point, walkName, workAt, planWalk, type State, type Trip, type WalkTrip} from '../core';
import './map.css';

type MapProps={state:State; trip:Trip; path:WalkTrip; onStation:(id:string)=>void; onEdge:(id:string)=>void;
  onPlace:(id:string)=>void; showList:boolean;toggleList:()=>void; focused?:number};
const annotations: [number,number,string,LucideIcon,string][]=[
  [718,498,'西九文化区',Landmark,'purple'],[815,570,'九龙公园',Trees,'green'],[878,639,'星光大道',FerrisWheel,'purple'],
  [1180,434,'启德邮轮码头',Ship,'blue'],[1015,743,'维多利亚公园',Trees,'green'],[969,507,'何文田',Building2,'gray'],
  [868,805,'会展中心',Landmark,'purple'],[694,979,'太平山',Trees,'green'],[1207,924,'大潭郊野公园',Trees,'green'],
  [383,746,'大屿山',Trees,'green'],[904,1043,'海洋公园',FerrisWheel,'purple'],[990,63,'大学',University,'purple'],
  [635,284,'葵涌',Building2,'gray'],[1310,355,'观塘区',Building2,'gray'],[490,827,'坚尼地城',Building2,'gray'],
  [1418,833,'筲箕湾',Ship,'blue'],[1431,370,'将军澳',Building2,'gray'],[1437,623,'魔鬼山',Trees,'green'],
  [322,460,'青衣',Trees,'green'],[734,305,'深水埗',Building2,'gray'],[979,217,'沙田',Building2,'gray'],
];
const districts:[number,number,string][]=[[982,646,'维 多 利 亚 港'],[991,987,'香 港 岛'],[845,395,'九 龙'],[437,683,'蓝 巴 勒 海 峡'],[1123,233,'新 界'],[1457,706,'鲤 鱼 门']];
const walkLabels:[number,number,string,LucideIcon,string][]=[
  [85,108,'云桥公园',Trees,'green'],[431,52,'星河商场',Building2,'purple'],[698,91,'社区医院',Cross,'red'],
  [377,236,'云河',Sailboat,'blue'],[617,425,'东侧广场',CircleParking,'gray'],
];
const pointXY=(id:string):XY=>[point(id)!.x,point(id)!.y];
const mix=([x,y]:XY,[x1,y1]:XY,t=.5):XY=>[x*(1-t)+x1*t,y*(1-t)+y1*t];
type Rect={x:number;y:number;w:number;h:number};
function placeLabel(x:number,y:number,w:number,h:number,W:number,H:number,used:Rect[],large:boolean){
  const gap=large?16:12;
  const options=[[x-w/2,y-gap-h],[x-w/2,y+gap],[x+gap,y-h/2],[x-gap-w,y-h/2]];
  const choice=options.find(([l,t])=>l>4 && t>4 && l+w<W-4 && t+h<H-4 &&
    used.every(p=>l+w+4<p.x||l>p.x+p.w+4||t+h+4<p.y||t>p.y+p.h+4));
  if(!choice && !large)return null;
  const [l,t]=choice||options[0];
  used.push({x:l,y:t,w,h});
  return {left:l+w/2,top:t+h/2};
}

export function RouteMap(props:MapProps){
  const {state,trip,path,showList,onEdge,onStation,onPlace}=props;
  const rail=state.view==='rail';
  const frame=useRef<HTMLDivElement>(null);
  const [box,setBox]=useState({w:850,h:770});
  const [cam,setCam]=useState({zoom:1,x:0,y:0});
  const [details,setDetails]=useState(true);
  const [menu,setMenu]=useState(false);
  const drag=useRef<{x:number;y:number;tx:number;ty:number;pointer:number}|null>(null);
  const routeKey=rail?JSON.stringify(state.rail):JSON.stringify(state.walk);
  useLayoutEffect(()=>{
    if(!frame.current)return;
    const watcher=new ResizeObserver(([v])=>{
      if(v.contentRect.width && v.contentRect.height)setBox({w:v.contentRect.width,h:v.contentRect.height});
    });
    watcher.observe(frame.current);
    return ()=>watcher.disconnect();
  },[]);
  useEffect(()=>{setCam({zoom:1,x:0,y:0});setMenu(false)},[routeKey]);
  const {w,h}=box;
  const compact=h<470||w<540;
  const visits=rail?trip.visits:[state.walk.origin,state.walk.destination];
  const ids=rail ? [...new Set([state.rail.from,...trip.segments.flatMap(s=>s.stops)])] :
    [...new Set([state.walk.origin,...path.steps.map(e=>e.to),state.walk.destination])];
  const geo=(id:string):XY=>rail?geography[id]:pointXY(id);
  const view=rail ? ids.map(geo) : [[80,70],[731,403]];
  const xs=view.map(p=>p[0]),ys=view.map(p=>p[1]);
  const cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
  const reserve=compact?0:56;
  const sx=(w-(compact?100:Math.min(240,w*.26)))/Math.max(rail?375:1,Math.max(...xs)-Math.min(...xs));
  const sy=(h-(compact?136:202)-reserve)/Math.max(rail?180:1,Math.max(...ys)-Math.min(...ys));
  const zoom=Math.max(.075,Math.min(sx,sy,rail?2.5:1.8))*cam.zoom;
  const dx=w/2-cx*zoom+cam.x,dy=(h-reserve)/2-cy*zoom+cam.y+(compact?12:5);
  const project=([x,y]:XY):XY=>[x*zoom+dx,y*zoom+dy];
  const screen=(id:string)=>project(geo(id));
  const sections=rail?trip.segments.map(s=>({ids:s.stops,color:lines[s.line].color})):
    path.steps.map((e,i)=>({ids:[e.from,e.to],color:props.focused===i?'#00836f':'#2857ed'}));
  const bounds=(x:number,y:number)=>x>4&&x<w-4&&y>4&&y<h-4;
  const used:Rect[]=[{x:10,y:9,w:compact?142:180,h:compact?44:60},{x:w-(compact?138:185),y:10,w:180,h:compact?44:62},
    {x:w-(compact?58:77),y:h-(compact?160:210),w:78,h:200},{x:8,y:h-45,w:232,h:40}];
  for(const id of ids){
    const [x,y]=screen(id);
    const half=visits.includes(id)?11:6;
    used.push({x:x-half,y:y-half,w:half*2,h:half*2});
  }
  if(!compact)used.push({x:w*.15,y:h-105,w:w*.7,h:105});
  const stationLabels=(rail?[...visits,...ids.filter(id=>!visits.includes(id))]:[...visits,'mall','hospital','park','west','eastSquare'])
    .filter((id,i,arr)=>arr.indexOf(id)===i).map(id=>{
      const [x,y]=screen(id);
      if(!bounds(x,y))return null;
      const first=id===visits[0],last=id===visits.at(-1);
      const kind=first?'start':last?'finish':visits.includes(id)?'transfer':'stop';
      const big=kind!=='stop';
      const name=rail?nameOf(id):id==='west'?'云桥路西侧':id==='hospital'?'医院入口':id==='mall'?'商场入口':id==='park'?'公园入口':walkName(id);
      if(!big&&compact&&zoom<.56)return null;
      const css=placeLabel(x,y,Math.min(name.length,10)*(big?17:14)+(big?51:10),big?42:24,w,h,used,big);
      if(!css)return null;
      return <button type="button" key={id} style={css} className={'place '+kind} onClick={()=>rail?onStation(id):onPlace(id)}
        aria-label={name+(rail?'站，查看设施':'，查看地点')}>
        {big&&<span>{first?'起':last?'终':<ArrowRightLeft size={14}/>}</span>}{name}
        {rail&&big&&workAt(id)&&<AlertTriangle size={17} aria-label="有工程公告"/>}
      </button>;
    });
  const setZoom=(factor:number)=>setCam(c=>{
    const z=Math.min(3.2,Math.max(.72,c.zoom*factor));
    return {zoom:z,x:c.x*z/c.zoom,y:c.y*z/c.zoom};
  });
  return <section className={'route-map'+(showList?' show-list':'')} aria-label={rail?'港铁行程示意图':'云桥街区示意图'}>
    <div className="map-canvas" ref={frame} onPointerDown={e=>{
      if(showList||e.button!==0||(e.target as HTMLElement).closest('button'))return;
      drag.current={x:e.clientX,y:e.clientY,tx:cam.x,ty:cam.y,pointer:e.pointerId};
      e.currentTarget.setPointerCapture(e.pointerId);
    }} onPointerMove={e=>{
      const d=drag.current;
      if(!d||d.pointer!==e.pointerId)return;
      const clamp=(n:number,limit:number)=>Math.max(-limit,Math.min(limit,n));
      setCam(c=>({...c,x:clamp(d.tx+e.clientX-d.x,w*c.zoom*.8),y:clamp(d.ty+e.clientY-d.y,h*c.zoom*.8)}));
    }} onLostPointerCapture={()=>{drag.current=null}} hidden={showList}>
      <svg aria-hidden="true" width="100%" height="100%">
        <g transform={'translate('+dx+' '+dy+') scale('+zoom+')'}>{rail?<Harbor rail={details}/>:<Neighborhood/>}</g>
        {details&&rail&&districts.map(([x,y,text])=>{
          const [a,b]=project([x,y]);
          if(a<76||a>w-76||b<68||b>h-65)return null;
          return <text key={text} x={a} y={b} fill={text.includes('港')&&text.includes('维')?'#337b9e':'#7f908e'}
            fontSize={compact?12:17} textAnchor="middle" fontWeight="600" letterSpacing={compact?1:4}>{text}</text>;
        })}
        {!rail&&state.walk.closed.length>0&&planWalk({...state.walk,closed:[]}).steps.map(e=>
          <polyline key={e.id} points={[e.from,e.to].map(id=>screen(id).join(',')).join(' ')}
            fill="none" stroke="#a45845" strokeDasharray="5 6" strokeWidth="4"/>)}
        {['base','track','light'].map(layer=><g key={layer} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {sections.map((s,i)=><polyline key={i} points={s.ids.map(id=>screen(id).join(',')).join(' ')}
            stroke={layer==='track'?s.color:'#fff'} strokeWidth={(layer==='base'?15:layer==='track'?9:2)*(compact?.72:1)}
            className={layer==='light'?'shine':''}/>)}
        </g>)}
        {sections.flatMap((s,i)=>s.ids.slice(1).map((id,j)=>{
          const a=screen(s.ids[j]),b=screen(id);
          if(Math.hypot(a[0]-b[0],a[1]-b[1])<(compact?80:72))return null;
          const [x,y]=mix(a,b);
          const angle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;
          return <path key={i+'-'+j} transform={'translate('+x+' '+y+') rotate('+angle+')'} d="M-2 -3L2 0L-2 3"
            stroke="white" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none"/>;
        }))}
        {ids.map(id=>{
          const [x,y]=screen(id), important=visits.includes(id), first=id===visits[0];
          if(!rail&&!important&&props.focused===undefined)return null;
          const color=important?(first?'#2053e6':id===visits.at(-1)?'#ed653f':'#182840'):sections.find(s=>s.ids.includes(id))?.color;
          return <g key={id} transform={'translate('+x+' '+y+')'}>
            {important&&<circle r={compact?13:18} fill={color} opacity=".16"/>}
            <circle r={important?compact?9:12:compact?4:5.7} fill={important?color:'#fff'} stroke={important?'white':color}
              strokeWidth={compact?2.3:3.5}/>
            {important&&<circle r={compact?3.5:5} fill="white"/>}
          </g>
        })}
      </svg>
      {stationLabels}
      {!rail&&edges.filter(e=>['lift-E4','east-ramp','narrow-gallery','hospital-entry'].includes(e.id)||state.walk.closed.includes(e.id)).map(e=>{
        const [x,y]=project(mix(geo(e.from),geo(e.to)));
        if(!bounds(x,y))return null;
        const status=path.blocked.find(b=>b.edge.id===e.id);
        const closed=state.walk.closed.includes(e.id);
        const caption=e.kind==='lift'?'E4':e.kind==='ramp'?'坡道':e.id==='narrow-gallery'?'90 cm':'';
        if(!closed&&!caption)return null;
        return <button key={e.id} type="button" className={'edge-pin '+(closed?'closed':status?'limited':'')} style={{left:x,top:y}}
          aria-label={e.label+'，'+(status?.reason||'查看条件')} onClick={()=>onEdge(e.id)}>{closed&&<X size={15}/>}{caption}</button>;
      })}
      {details&&(rail?annotations:walkLabels).map(([ax,ay,title,Icon,color])=>{
        const [x,y]=project([ax,ay]);
        if(!bounds(x,y)||compact||zoom<.42||(!rail&&['星河商场','东侧广场'].includes(title)))return null;
        const px=title.length*14+24;
        if(x<px/2+10 || x>w-px/2-10 || y<17 || y>h-20)return null;
        if(used.some(r=>r.x<x+px/2+4&&r.x+r.w>x-px/2-4&&r.y<y+20&&r.y+r.h>y-20))return null;
        if(ids.some(id=>{const [a,b]=screen(id);return Math.abs(x-a)<px/2+14&&Math.abs(y-b)<29}))return null;
        used.push({x:x-px/2,y:y-15,w:px,h:30});
        return <span aria-hidden="true" key={title} className={'map-label '+color} style={{left:x,top:y}}><Icon size={16}/>{title}</span>;
      })}
    </div>
    {showList&&<div className="route-list">
      <h2>{rail?'逐站行程':'路线分步说明'}</h2>
      <p>{rail?'选择任一车站查看公开资料。换乘按车站编号连接。':'选择某段通道可模拟临时受阻。'}</p>
      {rail?(trip.count?trip.segments.map((seg,i)=><article key={i}>
        <h3><span className="swatch" style={{background:lines[seg.line].color}}/>{lines[seg.line].label} · 往{nameOf(seg.direction)}方向</h3>
        <ol>{seg.stops.map((id,j)=><li key={id}><button onClick={()=>onStation(id)}>{nameOf(id)}站 <span>{j===0?i?'换乘':'上车':j===seg.stops.length-1?'下车':''}</span></button></li>)}</ol>
      </article>):<button className="soft" onClick={()=>onStation(state.rail.from)}>{nameOf(state.rail.from)}站设施</button>):
      path.possible?<ol>{path.steps.map(e=><li key={e.id}><button onClick={()=>onEdge(e.id)}>{instruction(e)}</button></li>)}{!path.steps.length&&'已在演练终点。'}</ol>:
      <p>没有符合条件的路线。请先核实封闭情况。</p>}
    </div>}
    <div className="map-toggle">
      <button type="button" aria-pressed={!showList} onClick={()=>showList&&props.toggleList()}><MapIcon size={17}/>示意图</button>
      <button type="button" aria-pressed={showList} onClick={()=>!showList&&props.toggleList()}><List size={17}/>步骤</button>
    </div>
    {!showList&&<>
      <div className="layers">
        <button type="button" className="map-icon" aria-label="图层设置" aria-expanded={menu} onClick={()=>setMenu(!menu)}><Layers size={20}/></button>
        {menu&&<label><input type="checkbox" checked={details} onChange={()=>setDetails(!details)}/>显示周边标注</label>}
      </div>
      <div className="map-controls">
        <button className="map-icon" aria-label="查看全程" title="查看全程" onClick={()=>setCam({zoom:1,x:0,y:0})}><LocateFixed size={20}/></button>
        <div><button className="map-icon" aria-label="放大" disabled={cam.zoom>=3.2} onClick={()=>setZoom(1.28)}><Plus size={20}/></button>
          <button className="map-icon" aria-label="缩小" disabled={cam.zoom<=.72} onClick={()=>setZoom(1/1.28)}><Minus size={20}/></button></div>
      </div>
      <span className="map-footer">{rail?'港铁开放数据 · 线路示意，非实景地图':'虚构街区 · 不用于实地导航'}</span>
    </>}
  </section>;
}
