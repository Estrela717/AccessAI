import {useEffect, useMemo, useRef, useState, type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {Accessibility, Bookmark, Camera, Check, CircleHelp, Copy, Footprints,
  ListChecks, MapPinned, Route, Share2, Sparkles, TrainFront, Trash2, Undo2} from 'lucide-react';
import {checked, credit, edge, nameOf, planRail, planWalk, profiles,
  stations, validateState, walkName, type RailInput, type State, type WalkInput} from './core';
import './styles.css';
import './view/content.css';
import {RouteMap} from './view/Map';
import {RailPanel, StationPicker, StationDetail, TripCard, TransferDialog} from './view/Rail';
import {Comparison, EdgeDetail, WalkPicker, WalkPanel, WalkSteps} from './view/Walk';
import {Assistant, Dock, SignReader, type ChatProps} from './view/Assistant';
import {Dialog, External, Sources, copyText} from './view/ui';
import {defaults, getSaved, keyOf, onlyCurrent, parse, persist, readSettings, summary} from './view/storage';
import {capabilities,local} from './view/cloud';
import {Cities,Kunming} from './view/Kunming';
import {initialAssistance,type Assistance} from './core';

type Modal='help'|'display'|'saved'|'station'|'from'|'to'|'settings'|'card'|'comparison'|'steps'|'edge'|'place'|'assistant'|'camera'|'share'|'cities'|'kunming'|'transfer';
const home=parse(location.hash);
if (location.protocol!=='file:') {
  const manifest=document.createElement('link');
  manifest.rel='manifest';manifest.href='app.webmanifest';document.head.append(manifest);
  if ('serviceWorker' in navigator && window.isSecureContext)
    window.addEventListener('load',()=>{void navigator.serviceWorker.register('sw.js').catch(()=>{})},{once:true});
}
function App(){
  const [state,setState]=useState<State>(home||defaults);
  const [prefs,setPrefs]=useState(readSettings);
  const [saved,setSaved]=useState(getSaved);
  const [list,setList]=useState(false);
  const [modal,setModal]=useState<Modal|null>(null);
  const [target,setTarget]=useState('');
  const [step,setStep]=useState(0);
  const [chat,setChat]=useState<ChatProps['history']>([]);
  const [question,setQuestion]=useState('');
  const [km,setKm]=useState<Assistance>(initialAssistance('wheelchair'));
  function openCity(draft:Assistance){setKm(draft);setModal('kunming')}
  const [cap,setCap]=useState(local);
  const [offline,setOffline]=useState(!navigator.onLine);
  const [toast,setToast]=useState('');
  const [undo,setUndo]=useState<State|null>(null);
  const timer=useRef<number|undefined>(undefined);
  const panel=useRef<HTMLElement>(null);
  const {rail,walk}=state;
  const trip=useMemo(()=>planRail(rail)!,[rail]);
  const path=useMemo(()=>planWalk(walk),[walk]);
  const isRail=state.view==='rail';
  const id=keyOf(state);
  const active=saved.some(s=>keyOf(s)===id);
  const close=()=>{setModal(null);setQuestion('')};
  const notify=(message:string)=>{
    setToast(message);window.clearTimeout(timer.current);
    timer.current=window.setTimeout(()=>setToast(''),3200);
  };
  function apply(next:State,message?:string){
    if(!validateState(next)){notify('行程条件有误，未修改当前设置。');return}
    if(keyOf(next)!==id){setUndo(state);setChat([]);setList(false);setStep(0)}
    if(next.view!==state.view)panel.current?.querySelector('.panel-scroll')?.scrollTo({top:0});
    setState(next);close();
    if(location.hash)window.history.replaceState(null,'',location.pathname+location.search);
    if(message)notify(message);
  }
  useEffect(()=>{
    const update=()=>{
      setOffline(!navigator.onLine);
      if(navigator.onLine)void capabilities().then(value=>setCap(navigator.onLine?value:local));
      else setCap(local);
    };
    update();
    if(location.hash&&!home)notify('链接中的行程不完整，已显示示例。');
    const sync=()=>{const incoming=parse(location.hash);if(incoming){setState(incoming);setChat([]);setUndo(null);setList(false);close()}};
    window.addEventListener('hashchange',sync);
    window.addEventListener('online',update);window.addEventListener('offline',update);
    return ()=>{window.removeEventListener('hashchange',sync);window.removeEventListener('online',update);window.removeEventListener('offline',update);window.clearTimeout(timer.current)};
  },[]);
  useEffect(()=>{
    document.documentElement.dataset.size=prefs.large?'large':'normal';
    document.documentElement.dataset.contrast=prefs.contrast?'high':'normal';
    document.documentElement.dataset.motion=prefs.still?'off':'on';
  },[prefs]);
  function changeRail(value:RailInput){
    if(value.avoidTransfer&&([value.from,value.to].includes(value.avoidTransfer)||!planRail(value))){
      notify('该行程与换乘限制冲突。请先通过“调整换乘”核实并解除限制。');return;
    }
    apply({...state,view:'rail',rail:value});
  }
  function changeWalk(value:WalkInput){apply({...state,view:'walk',walk:value})}
  function open(which:Modal,key:string){setTarget(key);setModal(which)}
  const station=(s:string)=>open('station',s);
  const showEdge=(s:string)=>open('edge',s);
  function assistant(text=''){setQuestion(text);setModal('assistant')}
  const camera=()=>setModal('camera');
  const pick=(which:'from'|'to')=>setModal(which);
  function updateSaved(next:State[],message:string){
    setSaved(next);notify(persist('saved',next)?message:'无法写入设备，变更仅本次有效。');
  }
  function toggleSaved(){
    if(active)updateSaved(saved.filter(s=>keyOf(s)!==id),'已取消收藏');
    else if(saved.length>=24)notify('本机已收藏 24 项，请先移除不需要的行程。');
    else updateSaved([onlyCurrent(state),...saved],'已收藏到本机');
  }
  function choose(id:string){
    if(modal!=='from'&&modal!=='to')return;
    if(isRail)changeRail({...rail,[modal]:id});
    else changeWalk({...walk,[modal==='from'?'origin':'destination']:id});
  }
  function renderModal(){
    const dialog=(title:string,body:ReactNode,kind='',wide=false)=><Dialog title={title} onClose={close} key={modal} wide={wide} kind={kind}>{body}
      {toast&&<span className="modal-toast" role="status">{toast}</span>}</Dialog>;
    switch(modal){
      case 'assistant': return dialog('出行助手',<Assistant state={state} cap={cap} onUse={s=>apply(s,'已应用助手方案')} notify={notify}
        onCamera={camera} onStation={station} onCity={openCity} start={question} history={chat} remember={setChat}/>,'assistant-dialog',true);
      case 'cities':return dialog('选择城市服务',<Cities close={close} kunming={()=>openCity(initialAssistance(rail.profile))}/>);
      case 'kunming':return dialog('昆明地铁 · 乘车协助',<Kunming start={km} notify={notify}/>);
      case 'from':case 'to': return dialog(modal==='from'?'选择起点':'选择终点',
        isRail?<StationPicker selected={rail[modal]} onSelect={choose}/>:<WalkPicker active={modal==='from'?walk.origin:walk.destination} choose={choose}/>);
      case 'station':return dialog(nameOf(target)+'站 · 无障碍设施',<StationDetail id={target} input={rail} onChange={changeRail} notify={notify}/>);
      case 'place':return dialog(walkName(target),<div className="modal-pad reading"><p>云桥街区中的虚构节点，可以从这里开始演练或把这里设为终点。</p>
        <div className="row even"><button className="soft" onClick={()=>changeWalk({...walk,origin:target})}>设为起点</button>
          <button className="primary" onClick={()=>changeWalk({...walk,destination:target})}>设为终点</button></div></div>);
      case 'settings':return dialog('选择线路偏好',<div className="modal-pad reading">
        <p>先比较你最关心的指标，结果相同时再看另一项。以公开站序为依据，不估算通勤时间。</p>
        <div className="choices small">{(['transfers','stops'] as const).map(p=>{
          const t=planRail({...rail,prefer:p})!;
          return <button key={p} onClick={()=>changeRail({...rail,prefer:p})} aria-pressed={p===rail.prefer}>
            <span><strong>{p==='transfers'?'少换乘':'少经停'}</strong><small>{t.count} 站 · 换乘 {t.transfers} 次</small></span>{p===rail.prefer&&<Check/>}
          </button>;
        })}</div>
        <p className="minor">换乘仅连接同一车站编号，未收录站外接驳。不同支线会计作衔接，实际直通安排以站方为准。</p></div>);
      case 'card':return dialog('我的出行卡',<TripCard input={rail} trip={trip} notify={notify}/>);
      case 'transfer':return dialog('比较换乘方案',<TransferDialog input={rail} trip={trip} change={changeRail}/>);
      case 'steps':return dialog('分步演练',<WalkSteps walk={walk} trip={path} step={step} setStep={setStep} notify={notify} onFinish={close}
        onBlock={w=>apply({...state,walk:w},'保留净宽要求，从当前节点重新规划')}/>);
      case 'edge':return dialog(edge(target)!.label,<EdgeDetail id={target} walk={walk} onChange={changeWalk}/>);
      case 'comparison':return dialog('路线对比与受阻原因',<Comparison walk={walk} trip={path} change={changeWalk} notify={notify}/>);
      case 'camera':return dialog('识别设施告示',<SignReader walk={walk} cap={cap} apply={w=>apply({...state,view:'walk',walk:w},'已应用模拟受阻，真实站点资料保持不变')}/>);
      case 'saved':return dialog('我的收藏',<div className="modal-pad reading">
        <p>只保存在本机浏览器。恢复收藏时会按当前数据重新计算。</p>
        {!saved.length?<div className="empty"><Bookmark size={32}/><h3>还没有收藏行程</h3>
          <button className="primary" onClick={()=>{toggleSaved();close()}}>收藏当前行程</button></div>:
          <ul className="saved-list">{saved.map(s=>{
            const tag=keyOf(s), a=s.view==='rail';
            const title=a?nameOf(s.rail.from)+' 至 '+nameOf(s.rail.to):walkName(s.walk.origin)+' 至 '+walkName(s.walk.destination);
            return <li key={tag}><button className="recall" onClick={()=>apply({...state,view:s.view,[s.view]:s[s.view]},'已恢复行程')}>
              {a?<TrainFront/>:<Footprints/>}<span><strong>{title}</strong>
                <small>{a?'港铁 · '+profiles[s.rail.profile]+' · '+(s.rail.prefer==='transfers'?'少换乘':'少经停')+
                  (s.rail.avoidTransfer?' · 不在'+nameOf(s.rail.avoidTransfer)+'换乘':''):
                '演练 · '+s.walk.width+' 厘米 · '+s.walk.closed.length+' 处受阻'+(s.walk.avoidRamp?' · 避开坡道':'')}</small></span></button>
              <button className="icon" aria-label={'移除收藏 '+title} onClick={()=>updateSaved(saved.filter(x=>keyOf(x)!==tag),'已移除收藏')}><Trash2/></button></li>;
          })}</ul>}
      </div>);
      case 'display':return dialog('辅助设置',<div className="modal-pad reading">
        <div className="checks">{([['large','放大界面文字'],['contrast','高对比度'],['still','减少动态效果']] as const).map(([k,t])=>
          <label key={k} className="spread">{t}<input type="checkbox" role="switch" checked={prefs[k]} onChange={e=>{
            const next={...prefs,[k]:e.target.checked};setPrefs(next);if(!persist('display',next))notify('设置仅本次有效。');
          }}/></label>)}</div>
        <p>还可以使用浏览器页面缩放。切换至步骤列表可跳过地图，出行卡支持系统朗读。</p>
        <button className="soft" onClick={()=>{setList(true);close()}}><ListChecks/>切换到文字步骤</button>
      </div>);
      case 'share':{
        const link=location.href.split('#')[0]+summary(state);
        return dialog('分享行程',<div className="modal-pad reading">
          <p>链接包含本次行程设置，包括站点及出行需求。请仅分享给信任的人。不会包含照片、对话或密钥。</p>
          {location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)?<p className="notice">当前为本机地址，适合在这台电脑上重新打开。跨设备请复制出行卡文字。</p>:null}
          <textarea aria-label="行程链接" value={link} readOnly rows={3} onFocus={e=>e.target.select()}/>
          <button className="primary" onClick={async()=>notify(await copyText(link)?'链接已复制':'请选择上方链接手动复制')}><Copy/>复制行程链接</button>
          {isRail&&<button className="soft" onClick={()=>setModal('card')}>打开出行卡</button>}
        </div>);
      }
      case 'help':return dialog('使用说明与数据来源',<div className="modal-pad reading">
        <h3><MapPinned/>行程预检</h3><p>先选起点、终点与出行需求。轻触站名查看设施和工程公告，在出行卡核对清单或向站员求助。示意图可以拖动和缩放。</p>
        <p>若不方便在某站转车，选择“换乘备选”可以比较其他换乘站。列车仍可能经停原站，整站停运时请查阅运营公告。</p>
        <p>覆盖港铁 9 条线的 {stations.length} 站、36 类设施。示例为中环至油塘。位置为手绘示意，不含机场快线、轻铁、站外步行或实时状态。资料快照获取于 {checked}。</p>
        <h3><Footprints/>街区演练</h3><p>模拟电梯停用、坡道封闭或施工。净宽只作演练输入，不能代替现实安全评估。所有节点、道路和距离均属虚构。</p>
        <h3><TrainFront/>昆明与断网场景</h3><p>点击行程预检旁的城市选择，可打开昆明乘车协助。支持离线缓存的浏览器在首次联网载入后可保存主界面、站点快照与规划代码。离线时无法查阅外部链接、拨通网络电话或使用云模型。请提前核实实际服务。</p>
        <h3><Sparkles/>出行助手</h3><p>{cap.configured?'本机已配置 '+cap.model+'。使用云端 AI 时会将问题和行程条件发送给模型服务。':'当前为本地查询。要启用真实 AI，请配置项目中的 .env 并启动本机服务。'} 对话仅保存在本页内存。可清空对话、取消请求或选择本地查询。语音输入由浏览器处理，可能使用在线服务。</p>
        <p>新对话中点“AI 实测”，可离线查看历史问答、工具纠错和告示识别的固定测试记录。</p>
        <h3><Camera/>图片隐私</h3><p>先遮住人脸和个人资料。本机重新编码照片，只有确认后才会送交视觉模型。服务端不写入图片文件。请以现场标识及站方指示为准。</p>
        <Sources/>
        <div className="row wrap"><External href="https://data.gov.hk/en/terms-and-conditions">资料使用条款</External>
          <a className="external" href="THIRD-PARTY-NOTICES.txt" target="_blank" rel="noopener noreferrer">第三方组件及许可</a></div>
        <div className="row wrap"><a className="external" href="legacy.html">省赛版 · 历史演示</a><a className="external" href="legacy.html?view=real">深圳等站点历史资料</a></div>
        <button className="soft" onClick={()=>apply(defaults,'已恢复示例行程')}>恢复示例行程</button>
      </div>);
      default:return null;
    }
  }
  return <>
    <a className="skip" href="#controls" onClick={e=>{e.preventDefault();panel.current?.focus()}}>跳到行程设置</a>
    <header className="topbar">
      <a className="brand" href="index.html" aria-label="AccessAI 首页"><img src="assets/mark.svg" alt=""/>Access<span>AI</span></a>
      <nav aria-label="主要功能">
        <button aria-current={isRail?'page':undefined} onClick={()=>apply({...state,view:'rail'})}><TrainFront/>行程预检</button>
        <button aria-current={!isRail?'page':undefined} onClick={()=>apply({...state,view:'walk'})}><Route/>街区演练</button>
        <button onClick={()=>setModal('saved')}><Bookmark/>我的收藏</button>
      </nav>
      <div className="tools">
        <button className="icon help" title="使用说明" aria-label="使用说明" onClick={()=>setModal('help')}><CircleHelp/></button>
        <button className="display-btn" aria-label="辅助设置" onClick={()=>setModal('display')}><Accessibility/><span>辅助设置</span></button>
        <button className="assistant-open" onClick={()=>assistant()}><Sparkles/><span>{offline?'离线查询':cap.configured?'AI 助手':'出行助手'}</span></button>
      </div>
    </header>
    <main className="workspace">
      <section className="panel" ref={panel} aria-label="行程设置" tabIndex={-1} id="controls">
        {isRail?<RailPanel input={rail} trip={trip} change={changeRail} pick={pick} station={station}
          card={()=>setModal('card')} saved={active} save={toggleSaved} compare={()=>setModal('transfer')} preferences={()=>setModal('settings')} cities={()=>setModal('cities')}/>:
          <WalkPanel input={walk} path={path} change={changeWalk} pick={pick} notify={notify} saved={active} save={toggleSaved}
            compare={()=>setModal('comparison')} camera={camera} showStep={()=>{setStep(0);setModal('steps')}} selectEdge={showEdge}/>}
      </section>
      <div className="map-shell">
        <RouteMap state={state} trip={trip} path={path} showList={list} toggleList={()=>setList(!list)} onStation={station} onEdge={showEdge} onPlace={id=>open('place',id)} focused={modal==='steps'?step:undefined}/>
        <div className="map-extra">
          {undo&&<button className="map-icon" title="撤销上次变更" aria-label="撤销上次变更" onClick={()=>{apply(undo,'已撤销上次变更');setUndo(null)}}><Undo2 size={19}/></button>}
          <button className="map-icon" title="分享行程" aria-label="分享行程" onClick={()=>setModal('share')}><Share2 size={18}/></button>
        </div>
        {!list&&<Dock open={assistant} cap={cap} notify={notify} camera={camera}/>}
      </div>
    </main>
    <div className="sr-only" aria-live="polite">{isRail?credit+'。'+trip.notices.map(w=>w.scope+'有停用公告').join('。'):''}</div>
    {!modal&&toast&&<div className="toast" role="status">{toast}</div>}
    {renderModal()}
  </>;
}
createRoot(document.getElementById('app')!).render(<App/>);
