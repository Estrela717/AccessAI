import {useState} from 'react';
import {ChevronRight, HeartHandshake, Phone, TrainFront} from 'lucide-react';
import {assistanceText,kmService,options,type Assistance} from '../core';
import {External,TextTools,type Announce} from './ui';

export function Cities({close,kunming}:{close:()=>void;kunming:()=>void}){
  return <div className="modal-pad reading">
    <p>按当地可核实的资料提供服务。城市之间不拼接路线。</p>
    <div className="choices small">
      <button onClick={close} aria-pressed="true"><TrainFront/><span>香港 · 港铁行程预检<small>95 个站点，支持换乘、设施、工程核对</small></span><ChevronRight/></button>
      <button onClick={kunming}><HeartHandshake/><span>昆明 · 乘车协助<small>准备爱心预约信息和可出示的沟通卡</small></span><ChevronRight/></button>
    </div>
    <a href="legacy.html?view=real" className="external">查看深圳等站点的省赛版资料</a>
  </div>;
}
export function Kunming({start,notify}:{start:Assistance;notify:Announce}){
  const [draft,update]=useState(start);
  const [show,setShow]=useState(false);
  const text=assistanceText(draft);
  return <div className="modal-pad reading">
    <p className="notice">本页只帮你准备沟通内容，不会代为预约。时间和地点由你填写，仅在当前窗口使用。</p>
    {show?<><div className="show-card">{text}</div><TextTools text={text} notify={notify} printable/>
      <button className="soft" onClick={()=>setShow(false)}>修改出行需求</button></>:
      <>
        <div className="city-fields">
          <label>出发站<input maxLength={24} placeholder="输入站名" value={draft.from} onChange={e=>update({...draft,from:e.target.value})}/></label>
          <label>目的站<input maxLength={24} placeholder="输入站名" value={draft.to} onChange={e=>update({...draft,to:e.target.value})}/></label>
        </div>
        <label className="city-time">预计出发时间（选填）<input type="datetime-local" value={draft.time} onChange={e=>update({...draft,time:e.target.value})}/></label>
        <fieldset className="checks"><legend>希望站方提供的协助</legend>
          {options.map((label,i)=><label key={i}><input type="checkbox" checked={draft.needs.includes(i)}
            onChange={e=>update({...draft,needs:e.target.checked?[...draft.needs,i]:draft.needs.filter(k=>k!==i)})}/>{label}</label>)}
        </fieldset>
        <button className="primary" onClick={()=>setShow(true)}>生成沟通卡</button>
      </>}
    <a className="tel soft" href={'tel:'+kmService.number}><Phone/>昆明地铁服务热线 {kmService.number}</a>
    <details><summary>如何联系站方</summary>
      <p>可致电咨询，或在昆明地铁 App、官方微信公众号查看爱心预约入口。出发前确认服务安排、集合位置和电梯状态。</p>
      <p>此处未收录昆明逐站出口数据。以下资料核对于 {kmService.checked}，具体安排以运营方回复为准。</p>
      <div className="row wrap"><External href={kmService.operator}>运营方提示</External>
        <External href={kmService.booking}>爱心预约</External><External href={kmService.guide}>乘车服务</External></div>
    </details>
  </div>;
}
