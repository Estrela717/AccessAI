import {type Profile} from './transit';

// Hand-off information only. No stop IDs, maps or connection facts are
// invented when a city has not supplied a compatible station inventory.
export const kmService = {
  booking:'https://www.kunming.cn/news/c/2023-06-20/13721952.shtml',
  guide:'https://yn.yunnan.cn/system/2024/05/17/033058960.shtml',
  operator:'https://m.weibo.cn/2/detail/5377475842677341',
  number:'0871-96596',
  checked:'2026-12-19',
};
export const options = ['确认无台阶出入口及电梯', '协助过闸和换乘', '上下车使用渡板', '引导至站台及出站口', '文字提示到站和换乘'];
export type Assistance={from:string;to:string;needs:number[];time:string};
export function initialAssistance(profile:Profile,request=''):Assistance {
  // Only copy explicit stop strings. The passenger can edit both fields.
  const parts=request.match(/从([\u4e00-\u9fff]{1,14}?站?)(?:出发)?(?:到|去|前往)([\u4e00-\u9fff]{1,14}?站)(?:[，。！？,.!?\s]|$)/);
  const needs=new Set(profile==='wheelchair'?[0,2]:profile==='vision'?[1,3]:[4]);
  if(/换乘|过闸|转线/.test(request))needs.add(1);
  if(/电梯|直梯|坡道/.test(request))needs.add(0);
  if(/渡板|折板|轮椅/.test(request))needs.add(2);
  if(/引路|引导|盲道/.test(request))needs.add(3);
  if(/听障|听不|文字/.test(request))needs.add(4);
  return {from:parts?.[1]??'',to:parts?.[2]??'',needs:[...needs],time:''};
}
export function assistanceText(info:Assistance){
  const {from,to,time,needs}=info;
  const place=from.trim()&&to.trim()?'从'+from.trim()+'前往'+to.trim():
    from.trim()?'从'+from.trim()+'出发':to.trim()?'前往'+to.trim():'乘坐昆明地铁';
  const when=time?'在 '+time.replace('T',' ')+' ':'';
  return '您好！我计划'+when+place+'。\n'+(needs.length?'希望得到以下协助\n'+needs.map(i=>'· '+options[i]).join('\n')+'\n':'')+
    '请问可以在哪里与站员会合？如果电梯停用，有替代通道吗？谢谢！';
}
