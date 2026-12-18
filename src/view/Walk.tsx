import {useState} from 'react';
import {AlertTriangle, ArrowLeft, Camera, Check, ChevronRight, Footprints, MapPin, Route, ShieldAlert, Undo2, X} from 'lucide-react';
import {alternatives, edge, edges, instruction, limit, nodes, planWalk, walkName, walkNotice, type WalkInput,type WalkTrip} from '../core';
import {Actions, Endpoints} from './Rail';
import {Speak, TextTools, type Announce} from './ui';

export const quick=['lift-E4','east-ramp','hospital-entry'];
export const blockName=(id:string)=>id==='lift-E4'?'E4 电梯停运':id==='east-ramp'?'东侧坡道封闭':id==='hospital-entry'?'医院入口施工':edge(id)?.label+'受阻';
export function block(w:WalkInput,id:string):WalkInput {
  return {...w,closed:w.closed.includes(id)?w.closed.filter(k=>k!==id):[...w.closed,id]};
}
type WalkProps={
  input:WalkInput; path:WalkTrip; pick:(side:'from'|'to')=>void; change:(next:WalkInput)=>void; notify:Announce;
  saved:boolean; save:()=>void; compare:()=>void; showStep:()=>void; camera:()=>void; selectEdge:(id:string)=>void;
};
function Width({input,change,notify}:Pick<WalkProps,'input'|'change'|'notify'>) {
  const [draft,setDraft]=useState(String(input.width));
  const update=()=>{
    if(!/^\d{2,3}$/.test(draft)||+draft<60||+draft>200) {
      setDraft(String(input.width));notify('请输入 60 到 200 之间的整数，此次未修改。');return;
    }
    if(+draft!==input.width)change({...input,width:Number(draft)});
  };
  return <div className="walk-width row spread"><label htmlFor="width">最小净宽</label>
    <div className="row"><input aria-label="最小净宽，厘米" type="number" min="60" max="200" step="1" id="width" inputMode="numeric" value={draft}
      onChange={e=>setDraft(e.target.value)} onBlur={update} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/>厘米</div></div>;
}
export function WalkPanel({input,path,pick,change,notify,save,saved,compare,camera,showStep,selectEdge}:WalkProps) {
  const initial=planWalk({...input,closed:[]});
  const delta=path.possible&&initial.possible ? path.distance!-initial.distance! : 0;
  const steps=path.steps;
  return <>
    <div className="panel-scroll walking">
      <div className="row spread heading"><h1>街区演练</h1><span className="region"><MapPin size={16}/>云桥 · 虚构</span></div>
      <Endpoints from={walkName(input.origin)} to={walkName(input.destination)} onChoose={pick}
        onSwap={()=>change({...input,origin:input.destination,destination:input.origin})}/>
      <Width key={input.width} input={input} change={change} notify={notify}/>
      <label className="row spread avoid">避开坡道<input type="checkbox" role="switch" checked={input.avoidRamp} onChange={e=>change({...input,avoidRamp:e.target.checked})}/></label>
      <div className="row spread obstacle-head"><h2>模拟受阻</h2>
        <button className="text-btn" onClick={camera}><Camera size={18}/>读告示</button></div>
      <div className="pills row wrap">
        {[...new Set([...quick,...input.closed])].map(id=><button type="button" key={id} aria-pressed={input.closed.includes(id)}
          onClick={()=>change(block(input,id))}>{input.closed.includes(id)&&<Check size={16}/>}{blockName(id)}</button>)}
      </div>
      <div className="divider"/>
      <div className="row spread summary">
        <h2 role="status">{path.possible?<><b>{path.distance}</b> 米{delta>0&&<small className="delta">绕行 +{delta} 米</small>}</>:'没有已知可行路线'}</h2>
        {input.closed.length>0&&<button className="text-btn" onClick={()=>change({...input,closed:[]})}><Undo2 size={16}/>清除受阻</button>}
      </div>
      {path.possible?<p>{steps.length?steps.some(e=>e.kind==='lift')?'经 E4 电梯':steps.some(e=>e.kind==='ramp')?'经东侧坡道':'沿已知步行通道':'起点与终点相同'}
        {path.minWidth&&<> · 最窄处 {path.minWidth} 厘米</>}</p>:
        <div className="work-note"><div><ShieldAlert/><span>保留净宽要求及受阻情况，不采用楼梯或待核实通道。</span></div></div>}
      <button className="detail-link" onClick={compare}><Route/>为什么这样规划？<ChevronRight/></button>
      {path.possible&&steps.length>0&&<button className="text-btn step-btn" onClick={showStep}><Footprints/>分步演练 · {steps.length} 段</button>}
      {!path.possible&&path.blocked.filter(b=>path.frontier.includes(b.edge.id)).map(b=>
        <button key={b.edge.id} className="detail-link" onClick={()=>selectEdge(b.edge.id)}>{b.edge.label} · {b.reason}<ChevronRight/></button>)}
      <p className="fineprint">{walkNotice}</p>
    </div>
    <Actions saved={saved} onSave={save} onOpen={path.possible?showStep:compare} text={path.possible?'开始分步演练':'查看受阻原因'}/>
  </>;
}
export function WalkPicker({active,choose}:{active:string;choose:(id:string)=>void}) {
  const primary=['west','mall','hospital','park','liftSouth','liftNorth','eastSquare'];
  const ids=[...new Set([...primary,...nodes.map(n=>n.id)])];
  return <div className="modal-pad">
    <p className="minor">只选择示意图中的地点，不需要设备定位。</p>
    <div className="choices">{ids.map(id=><button key={id} onClick={()=>choose(id)} aria-pressed={id===active}>{walkName(id)}
      {id===active&&<Check size={19}/>}</button>)}</div>
  </div>;
}
export function Comparison({walk,trip,change,notify}:{walk:WalkInput;trip:WalkTrip;change:(w:WalkInput)=>void;notify:Announce}){
  const baseline=planWalk({...walk,closed:[]});
  const detours=alternatives(walk,trip);
  const text=['要求净宽至少 '+walk.width+' 厘米。',trip.possible?'路线共 '+trip.distance+' 米。':'没有满足条件的已知路线。',
    ...trip.steps.map(instruction),walkNotice].join('\n');
  return <div className="modal-pad reading">
    <p>先排除台阶、资料不全、净宽不足和已封闭的路段，再从剩下的通道中选距离最短的路径。净宽下限为 {walk.width} 厘米。</p>
    <div className="compare-table">
      <div><span>清除受阻后</span><strong>{baseline.possible?baseline.distance+' 米':'无路线'}</strong></div>
      <div><span>当前条件</span><strong>{trip.possible?trip.distance+' 米':'无路线'}</strong></div>
    </div>
    <h3>已排除的路段</h3>
    <ul className="facts">{trip.blocked.map(({edge:e,reason})=><li key={e.id}>{e.label} · <b>{reason}</b></li>)}</ul>
    {detours.length>0&&<>
      <h3>如果某一段也受阻</h3>
      <p>保持其余条件不变，逐段重新计算。选择一项可继续演练。</p>
      <div className="choices small">{detours.map(d=><button key={d.edge.id} onClick={()=>change(d.changed)}>
        <span>{d.edge.label}</span><strong>{d.delta===null?'无替代路线':'多走 '+d.delta+' 米'}</strong></button>)}</div>
    </>}
    <details><summary>手动设置其他路段</summary>
      <div className="checks">{edges.filter(e=>e.known&&e.kind!=='stairs').map(e=>
        <label key={e.id}><input type="checkbox" checked={walk.closed.includes(e.id)} onChange={()=>change(block(walk,e.id))}/>{e.label}受阻</label>)}</div>
    </details>
    <TextTools text={text} notify={notify} printable/>
    <p className="minor">{walkNotice}</p>
  </div>;
}
export function WalkSteps({walk,trip,step,setStep,onBlock,onFinish,notify}:{walk:WalkInput;trip:WalkTrip;step:number;setStep:(n:number)=>void;
  onBlock:(w:WalkInput)=>void;onFinish:()=>void;notify:Announce}){
  const e=trip.steps[step];
  const text=e?instruction(e):'演练结束，已到达'+walkName(walk.destination)+'。';
  return <div className="modal-pad reading">
    <div className="row spread"><span className="minor">{e?'第 '+(step+1)+' / '+trip.steps.length+' 段':'已完成'}</span><Speak text={text} notify={notify}/></div>
    <progress max={trip.steps.length||1} value={e?step+1:trip.steps.length||1}/>
    <div className="show-card" role="status">{text}</div>
    {e&&<><p>模拟起步位置为{walkName(e.from)}，本段净宽 {e.width} 厘米。</p>
      <button className="detail-link" onClick={()=>onBlock({...block(walk,e.id),origin:e.from})}><AlertTriangle/>此段受阻，从这里改道<ChevronRight/></button></>}
    <div className="row even">
      <button className="soft" disabled={!step} onClick={()=>setStep(step-1)}><ArrowLeft/>上一段</button>
      <button className="primary" onClick={()=>e?setStep(step+1):onFinish()}>{e?'已走完本段':'结束演练'}</button>
    </div>
    <p className="minor">{walkNotice}</p>
  </div>;
}
export function EdgeDetail({id,walk,onChange}:{id:string;walk:WalkInput;onChange:(w:WalkInput)=>void}){
  const e=edge(id)!;
  return <div className="modal-pad reading">
    <p>{walkName(e.from)} 至 {walkName(e.to)}，模拟路段长 {e.distance} 米，净宽 {e.width} 厘米。</p>
    <p>{limit(e,walk)||'此段满足当前演练条件。'}</p>
    <button className="primary" onClick={()=>onChange(block(walk,id))}>{walk.closed.includes(id)?<><X/>取消此处受阻</>:<><AlertTriangle/>模拟此段受阻</>}</button>
  </div>;
}
