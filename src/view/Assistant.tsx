import {useEffect,useRef,useState,type FormEvent} from 'react';
import {Bot, Camera, Check, ChevronRight, Cloud, Cpu, ImagePlus, LoaderCircle, Mic,
  PencilLine, ScanText, Send, Sparkles, Square, X} from 'lucide-react';
import {answer, byId, edge, nameOf, validateState, walkName, type Answer,type Assistance,type State,type WalkInput} from '../core';
import {block} from './Walk';
import {Examples} from './Examples';
import {Citations, TextTools, type Announce} from './ui';
import {exampleSign,picture,stream,type Capabilities} from './cloud';

type Result=Answer&{mode?:string;model?:string;trace?:{tool:string;label:string;status:string}[]};
type Exchange={q:string;a:Result;context:State};
type Recognition={lang:string;start:()=>void;abort:()=>void;onresult:(e:{results:{transcript:string}[][]})=>void;onend:()=>void;onerror:()=>void};
const speech=window as Window & {webkitSpeechRecognition?:new()=>Recognition;SpeechRecognition?:new()=>Recognition};
export const makeRecognizer=speech.SpeechRecognition||speech.webkitSpeechRecognition;
export function Voice({update,notify}:{update:(text:string)=>void;notify:Announce}){
  const ref=useRef<Recognition|null>(null);
  const [busy,setBusy]=useState(false);
  useEffect(()=>()=>{const item=ref.current;ref.current=null;item?.abort()},[]);
  if(!makeRecognizer)return null;
  const record=()=>{
    if(ref.current) {ref.current.abort();return}
    const r=new makeRecognizer();r.lang='zh-CN';ref.current=r;
    r.onresult=e=>update(e.results[0][0].transcript.slice(0,500));
    r.onerror=()=>{if(ref.current)notify('语音输入不可用，请改用键盘。')};
    r.onend=()=>{setBusy(false);ref.current=null};
    try{r.start();setBusy(true)}catch{ref.current=null;notify('请检查浏览器的麦克风权限。')}
  };
  return <button type="button" className="icon" title="浏览器语音输入，可能联网" aria-label={busy?'停止语音输入':'使用浏览器语音输入，可能联网'} onClick={record}>
    {busy?<Square/>:<Mic/>}</button>;
}
export type ChatProps={
  state:State;cap:Capabilities;notify:Announce;onUse:(next:State)=>void;onCamera:()=>void;
  onStation:(id:string)=>void;onCity:(v:Assistance)=>void;start:string;history:Exchange[];remember:(items:Exchange[])=>void;
};
export function Assistant({state,cap,notify,onUse,onCamera,onStation,onCity,start,history,remember}:ChatProps){
  const [live,setLive]=useState(cap.configured);
  const [examples,setExamples]=useState(false);
  const composer=useRef<HTMLTextAreaElement>(null);
  const reviewButton=useRef<HTMLButtonElement>(null);
  const [text,setText]=useState(start);
  const [pending,setPending]=useState('');
  const [stage,setStage]=useState('');
  const [error,setError]=useState('');
  const controller=useRef<AbortController|null>(null);
  const log=useRef<HTMLDivElement>(null);
  const previous=history.at(-1)?.a;
  const context=history.at(-1)?.context??state;
  const focus=previous?.focus;
  const example=context.view==='rail'?['中环到油塘，B2 电梯现在能用吗？','尖沙咀站闸外有无障碍洗手间吗？','在昆明坐轮椅，怎么预约乘车协助？','如果云桥 E4 停运，怎么去星河商场？']:
    ['E4 停运，怎么去星河商场？','净宽至少 120 厘米，怎么去商场？','医院入口施工，还能到医院吗？','香港大学站有盲道吗？'];
  useEffect(()=>()=>controller.current?.abort(),[]);
  useEffect(()=>{
    if(!cap.configured){controller.current?.abort();setLive(false)}
  },[cap.configured]);
  useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[history.length,pending,error]);
  async function send(e?:FormEvent,useCloud=live){
    e?.preventDefault();
    if(!text.trim()||controller.current)return;
    const c=new AbortController();controller.current=c;
    const message=text.trim();
    const body={...context,message,focus};
    setText('');setError('');setStage(useCloud?'正在连接模型':'本地核验中');setPending(message);
    try {
      const result:Result= useCloud ? await stream<Result>('journey',body,c.signal,setStage) : answer(body);
      if(result.next&&!validateState(result.next))throw new Error('返回的行程资料不完整。');
      if(!c.signal.aborted)remember([...history.slice(-7),{q:message,a:result,context:result.next??context}]);
    } catch(err) {
      if(!c.signal.aborted) {setError(err instanceof Error&&!/failed to fetch/i.test(err.message)?err.message:'连接中断，问题已保留。可以重试或切换本地。');setText(message)}
      else setText(message);
    } finally{controller.current=null;setPending('')}
  }
  if(examples)return <Examples back={message=>{
    setExamples(false);
    if(message)setText(message);
    requestAnimationFrame(()=>{(message?composer:reviewButton).current?.focus()});
  }}/>;
  return <div className="assistant-panel">
    <div className="assistant-mode row spread">
      <div className="pills row"><button disabled={!cap.configured||!!pending} aria-pressed={live} onClick={()=>setLive(true)}><Cloud size={17}/>云端 AI</button>
        <button disabled={!!pending} aria-pressed={!live} onClick={()=>setLive(false)}><Cpu size={17}/>本地查询</button></div>
      {history.length?<button type="button" className="text-btn" disabled={!!pending} onClick={()=>{remember([]);setError('')}}>清空对话</button>:
        <button ref={reviewButton} type="button" className="text-btn review-button" disabled={!!pending} onClick={()=>setExamples(true)}>AI 实测</button>}
    </div>
    <div ref={log} className="chat-log" role="log" aria-label="助手对话">
      {!history.length&&!pending&&<div className="empty-chat"><Bot size={35}/><h3>这段路，有什么需要核实？</h3>
        <p>可以问车站电梯、洗手间或换乘，也能演练临时受阻。选择问题后可修改再发送。</p>
        {example.map(q=><button key={q} onClick={()=>setText(q)}>{q}<ChevronRight size={17}/></button>)}
      </div>}
      {history.map(({q,a},i)=><article key={i+q}>
        <div className="user-text">{q}</div>
        <div className="answer"><small>{a.mode==='live'?a.model+' · 工具核验':'本地查询 · 未调用模型'}</small>
          <h3>{a.title}</h3><p>{a.detail}</p>
          {a.card&&<div className="show-card">{a.card}</div>}
          {a.suggestion&&!a.card&&<p className="suggestion">可以这样问站员<br/>{a.suggestion}</p>}
          <p className="minor">{a.notice}</p>
          <Citations items={a.sources} retrieval={a.retrieval}/>
          {a.trace&&<details className="citation"><summary>查看处理过程</summary>
            {a.trace.map((s,j)=><p key={j}>{s.label} <small>{s.tool} · {s.status==='adjusted'?'已调整':s.status==='fallback'?'使用原排序':'完成'}</small></p>)}</details>}
          <TextTools text={a.card||[a.title,a.detail,a.notice].join('。')} notify={notify}/>
          {a.next&&<button className="primary" onClick={()=>onUse(a.next!)}><Check/>应用到{a.next.view==='rail'?'行程':'演练'}</button>}
          {a.kunming&&<button className="primary" onClick={()=>onCity(a.kunming!)}>准备昆明乘车沟通卡</button>}
          {!a.next&&a.focus&&byId.has(a.focus)&&<button className="primary" onClick={()=>onStation(a.focus!)}>查看{nameOf(a.focus)}站设施</button>}
        </div>
      </article>)}
      {pending&&<><div className="user-text">{pending}</div><p className="row" role="status"><LoaderCircle className="spin"/>{stage}</p></>}
      {error&&<div className="error"><p role="alert">{error}</p>
        {text.trim()&&!pending&&<button className="soft try-local" type="button" onClick={()=>{
          setLive(false);void send(undefined,false);
        }}><Cpu size={17}/>改用本地查询</button>}
      </div>}
    </div>
    <form className="composer" onSubmit={send}>
      <div className="context-line">参考{context.view==='rail'?'行程 · '+nameOf(context.rail.from)+' 至 '+nameOf(context.rail.to)+(focus?' · 追问'+nameOf(focus)+'站':''):
        '演练 · '+walkName(context.walk.destination)+' · '+context.walk.width+' 厘米'}</div>
      <textarea ref={composer} data-autofocus aria-label="输入出行问题" value={text} disabled={!!pending} rows={2} maxLength={500} placeholder="说说你想去哪里，或遇到的困难"
        onChange={e=>setText(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void send()}}}/>
      <div className="row spread"><div className="row">
        <button disabled={!!pending} type="button" className="text-btn" onClick={onCamera}><Camera/>读告示</button>
        {!pending&&<Voice update={setText} notify={notify}/>}</div>
        {pending?<button className="soft" type="button" onClick={()=>controller.current?.abort()}><Square size={15}/>取消</button>:
          <button type="submit" className="send" aria-label="发送问题" disabled={!text.trim()}><Send size={19}/>发送</button>}
      </div>
      <small>{live?'发送后，问题与当前行程将交给 '+cap.model+' 处理，请勿输入隐私信息。':
        cap.configured?'本地规则处理，不向模型发送本次问题。':'云端模型未启用，当前使用本地资料和路线规则。'}{makeRecognizer?' 语音输入由浏览器处理，可能联网。':''}</small>
    </form>
  </div>;
}
export function Dock({open,cap,notify,camera}:{open:(s:string)=>void;cap:Capabilities;notify:Announce;camera:()=>void}){
  const [value,setValue]=useState('');
  function submit(e:FormEvent){e.preventDefault();open(value);setValue('')}
  return <form className="dock" onSubmit={submit}>
    <button type="button" className="ai-orb" aria-label="打开出行助手" onClick={()=>open(value)}><Sparkles size={22}/></button>
    <input aria-label="向助手提问" maxLength={500} placeholder={cap.configured?'问 AI，沿途有哪些无障碍设施？':'查询电梯、无障碍洗手间或换乘…'} value={value} onChange={e=>setValue(e.target.value)}/>
    <button className="icon" type="button" onClick={camera} title="识别设施告示" aria-label="识别设施告示"><Camera/></button>
    <Voice update={setValue} notify={notify}/>
    <button type="submit" className="send" aria-label="前往出行助手"><Send size={21}/></button>
  </form>;
}

type Sign={facility:'lift'|'ramp'|'passage'|'stairs'|'unknown';status:'closed'|'open_notice'|'uncertain';quote:string;model:string;notice:string};
const kind={lift:'电梯',ramp:'坡道',passage:'通道',stairs:'楼梯',unknown:'无法辨认'};
export function SignReader({cap,walk,apply}:{cap:Capabilities;walk:WalkInput;apply:(w:WalkInput)=>void}) {
  const [url,setUrl]=useState('');
  const [consent,setConsent]=useState(false);
  const [busy,setBusy]=useState('');
  const [error,setError]=useState('');
  const [result,setResult]=useState<Sign>();
  const [id,setId]=useState('');
  const [confirmed,setConfirmed]=useState(false);
  const [demo,setDemo]=useState(false);
  const controller=useRef<AbortController|null>(null);
  useEffect(()=>()=>controller.current?.abort(),[]);
  function reset(){
    setUrl('');setError('');setId('');setResult(undefined);setConsent(false);setConfirmed(false);setDemo(false);
  }
  async function read(){
    if(!url||!consent||controller.current)return;
    setError('');setBusy('正在识别告示');
    const c=new AbortController();controller.current=c;
    try{
      const out=await stream<Sign>('sign',{image:url,consent:true},c.signal,setBusy);
      if(!c.signal.aborted)setResult(out);
    }catch(err){if(!c.signal.aborted)setError(err instanceof Error?err.message:'识别失败，可手动标记。')}
    finally{setBusy('');controller.current=null}
  }
  // A sample only supplies a picture. It must never override the user's
  // origin, destination, width requirement or existing closures.
  const ready=confirmed&&!!id&&!walk.closed.includes(id);
  return <div className="modal-pad reading sign-reader">
    <p>识别告示中的停用信息，再由你核对地点。只影响虚构云桥演练，不会发布上报或改写真实车站状态。</p>
    {cap.vision?<>{!url?<div className="row even wrap">
      <label className="file-upload soft"><ImagePlus/>选择照片<input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e=>{
        const file=e.target.files?.[0];if(!file)return;
        e.target.value='';reset();
        try{setUrl(await picture(file))}catch(err){setError(err instanceof Error?err.message:'图片无法打开')}
      }}/></label>
      <button className="soft" onClick={()=>{reset();setUrl(exampleSign());setDemo(true)}}><ScanText/>演练样图</button>
    </div>:<>
      <div className="image-preview"><img src={url} alt={demo?'云桥演练告示样图，E4 无障碍电梯维修期间暂停使用':'待确认的告示图片'}/>
        <button className="icon" disabled={!!busy} onClick={reset} aria-label="移除图片"><X/></button>
      </div>
      {!result&&<>
        <label className="consent"><input type="checkbox" disabled={!!busy} checked={consent} onChange={e=>setConsent(e.target.checked)}/>
          我已移除人脸、证件等隐私，同意将此图发送至 {cap.vision} 识别。应用不保存照片。</label>
        {busy?<button className="soft" onClick={()=>controller.current?.abort()}><LoaderCircle className="spin"/>{busy} · 取消</button>:
        <button className="primary" disabled={!consent} onClick={read}><ScanText/>识别告示</button>}
      </>}
      {result&&<div className="recognition" role="status"><h3>{kind[result.facility]} · {result.status==='closed'?'疑似停用':result.status==='open_notice'?'疑似恢复告示':'状态不确定'}</h3>
        <p>{result.quote?'“'+result.quote+'”':'没有读取到明确的文字。'}</p><small>{result.notice}</small>
      </div>}
    </>}</>:<p className="notice">视觉模型未启用。请手动选择受阻设施，或在已配置服务的本机版识别告示。</p>}
    {error&&<p className="error" role="alert">{error}</p>}
    <h3><PencilLine/>手动核对受阻地点</h3>
    <select aria-label="选择受阻地点" value={id} onChange={e=>{setId(e.target.value);setConfirmed(false)}}>
      <option value="">选择演练设施</option>{['lift-E4','east-ramp','hospital-entry'].map(k=><option key={k} value={k} disabled={walk.closed.includes(k)}>{edge(k)?.label}{walk.closed.includes(k)?'（已受阻）':''}</option>)}
    </select>
    <label className="consent"><input type="checkbox" disabled={!id} checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/>
      确认在当前演练（去{walkName(walk.destination)}，最小净宽 {walk.width} 厘米）中模拟所选设施停用。</label>
    <button className="primary" disabled={!ready||!!busy} onClick={()=>apply(block(walk,id))}>应用到街区演练</button>
  </div>;
}
