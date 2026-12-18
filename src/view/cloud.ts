export type Capabilities={configured:boolean;model:string|null;vision:string|null};
export const local:Capabilities={configured:false,model:null,vision:null};
export async function capabilities():Promise<Capabilities>{
  // The supplied API listens exclusively on the loopback interface. A
  // static mirror must not probe untrusted hosts for model capabilities.
  if(location.protocol==='file:'||!['localhost','127.0.0.1','[::1]'].includes(location.hostname))return local;
  try {
    const res=await fetch('api/capabilities',{cache:'no-store',signal:AbortSignal.timeout(3000)});
    if(!res.ok||!res.headers.get('Content-Type')?.includes('application/json'))return local;
    const data=await res.json();
    return data.configured===true&&typeof data.model==='string'?data:local;
  } catch {return local}
}
export async function stream<T>(endpoint:'journey'|'sign', body:unknown, signal:AbortSignal, stage:(label:string)=>void):Promise<T>{
  const res=await fetch('api/'+endpoint,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});
  if(!res.ok || !res.body || !res.headers.get('Content-Type')?.includes('text/event-stream')){
    const error=await res.json().catch(()=>null);
    throw new Error(error?.error?.message || '服务不可用，请切换到本地查询。');
  }
  const reader=res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer='';
  try{
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      buffer+=value;
      const parts=buffer.split(/\r?\n\r?\n/);buffer=parts.pop()!;
      for(const part of parts){
        const evt=part.match(/^event:\s*([a-z]+)/m)?.[1];
        const raw=part.match(/^data:\s*(.+)$/m)?.[1];if(!raw)continue;
        const data=JSON.parse(raw);
        if(evt==='stage')stage(data.label);
        if(evt==='error')throw new Error(data.message);
        if(evt==='result')return data as T;
      }
    }
    throw new Error('响应未完成，请重试。');
  } finally{await reader.cancel().catch(()=>{})}
}
export async function picture(file:File):Promise<string>{
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024)
    throw new Error('请选择不超过 10 MB 的 JPEG、PNG 或 WebP 图片。');
  const img=await createImageBitmap(file);
  try {
    if(Math.min(img.width,img.height)<32||img.width*img.height>32000000)throw new Error('图片尺寸异常，请尝试截图后重选。');
    const canvas=document.createElement('canvas');
    const ratio=Math.min(1,1280/Math.max(img.width,img.height));
    canvas.width=Math.round(img.width*ratio);canvas.height=Math.round(img.height*ratio);
    const ctx=canvas.getContext('2d')!;ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    for(const quality of [.88,.74,.6]){
      const jpeg=canvas.toDataURL('image/jpeg',quality);
      if(jpeg.length<=1250000)return jpeg;
    }
    throw new Error('请裁剪图片，只保留需要识别的告示。');
  }finally{img.close()}
}
export function exampleSign(){
  const canvas=document.createElement('canvas');canvas.width=980;canvas.height=630;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#f8f7ef';ctx.fillRect(0,0,980,630);
  ctx.strokeStyle='#283544';ctx.lineWidth=8;ctx.strokeRect(24,24,932,582);
  ctx.textAlign='center';
  ctx.fillStyle='#ffdb53';ctx.fillRect(28,28,924,124);
  ctx.font='bold 56px "Microsoft YaHei", sans-serif';ctx.fillStyle='#142037';ctx.fillText('云桥街区 · 演练告示',490,112);
  ctx.font='bold 76px "Microsoft YaHei", sans-serif';ctx.fillText('E4 无障碍电梯',490,284);
  ctx.font='bold 92px "Microsoft YaHei", sans-serif';ctx.fillStyle='#b5392e';ctx.fillText('维修期间 暂停使用',490,430);
  ctx.fillStyle='#424c5f';ctx.font='38px "Microsoft YaHei", sans-serif';ctx.fillText('模拟场景，仅供功能测试',490,548);
  return canvas.toDataURL('image/jpeg',.89);
}
