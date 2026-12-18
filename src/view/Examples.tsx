import {useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Check,Files,History} from 'lucide-react';
import samples from '../../data/public-examples.json';

const actions:Record<string,string>={
  check_journey:'预检行程',search_facilities:'查车站设施',compare_transfer:'比较换乘方案',
  compare_detour:'计算演练绕行',clarify:'停下并请求澄清',
};
export function Examples({back}:{back:(text?:string)=>void}) {
  const [index,setIndex]=useState(0);
  const title=useRef<HTMLHeadingElement>(null);
  useEffect(()=>{title.current?.focus()},[]);
  const text=samples.text[index];
  const image=samples.images[0];
  const menu=[...samples.text.map(v=>v.label),'告示识别'];
  const result=text||image;
  return <div className="review-examples modal-pad reading">
    <button className="text-btn" onClick={()=>back()}><ArrowLeft size={17}/>返回提问</button>
    <h3 ref={title} tabIndex={-1}><History size={21}/>AI 实测记录</h3>
    <p className="minor">以下节选自固定案例的历史调用。查看记录不会请求模型。文字示例采用中环至油塘的轮椅行程。</p>
    <div className="pills row wrap" role="group" aria-label="选择实测记录">
      {menu.map((name,i)=><button key={name} aria-pressed={i===index} onClick={()=>setIndex(i)}>{name}</button>)}
    </div>
    <section className="example-result" aria-live="polite" aria-atomic="true">
      <div className="row spread wrap minor"><b>{result.model}</b>
        <span>{result.date} · {text?text.id:'2 张合成图'}</span></div>
      {text?<><p className="sample-input">{text.message}</p>
        <h4>{text.title}</h4><p>{text.detail}</p>
        <ol className="record-steps">
          <li><Check size={15}/><span>模型选择 {actions[text.firstTool]} <code>{text.firstTool}</code></span></li>
          {text.corrected&&<li><Check size={15}/><span>工具核验后改为{actions[text.task]}。真实站点与虚构街区不能拼接。</span></li>}
          {text.sourceIds.length>0&&<li><Files size={15}/><span>核对 {text.sourceIds.length} 条依据{text.reviewed?'，模型排序已通过验证':''}
            <small>{text.sourceIds.join(' · ')}</small></span></li>}
        </ol>
        <p className="minor">{text.id==='T01'?'首次连接失败，单题重试成功。':''}该次用时 {(text.ms/1000).toFixed(2)} 秒。设备状态须向站方确认。</p>
      </>:samples.images.map(v=><div className="sample-notice" key={v.id}>
        <p className="sample-input">样图文字　{v.title}　{v.caption}</p>
        <h4>{v.status==='closed'&&v.facility==='lift'?'电梯 · 疑似停用':'无法判定设施或状态'}</h4>
        <p>{v.quote?'识别文字“'+v.quote+'”':'未提取到明确的设施告示。'}</p>
        <small>实测 {(v.ms/1000).toFixed(2)} 秒。识别不会自动封闭通道。</small>
      </div>)}
    </section>
    {text&&<>
      <button className="soft" onClick={()=>back(text.message)}>将问题填入助手<ArrowRight size={17}/></button>
      <small>只带入文字，实际查询基于你的当前行程。请核对后再发送。</small>
    </>}
  </div>;
}
