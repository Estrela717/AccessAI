import {labels,zh} from './transit';

// Search descriptions are local vocabulary for retrieving a public facility
// category. A match CANNOT establish that any particular station has it.
// Only positive entries in station.yes may become a facility citation.
const descriptors:Record<string,string>={
  AJ1:'地面入口 平进平出 街道同层 平层入口',
  AJ2:'轮椅斜坡 斜道 缓坡 坡道',
  AJ3:'直梯 街道升降机 垂直电梯 进站前',
  AJ4:'外部单位管理 非港铁电梯 出入口',
  AJ5:'轮椅平台 楼梯升降 上下楼平台',
  AJ8:'付费区电梯 站厅到月台 升降机 直梯',
  MJ1:'宽闸 检票通道 检票机 通道太窄 过闸 闸口 推车检票',
  MJ2:'渡板 搭板 踏板 板子 板桥 跨越车门空隙 轮椅进车厢 候车月台间隙',
  MJ3:'轮椅停放 车内空间 车厢位置 多用途区域',
  MJ4:'如厕 解手 方便一下 洗手间 卫生间 进闸前 厕所',
  MJ5:'如厕 解手 方便一下 洗手间 卫生间 付费区 厕所',
  MJ6:'如厕 解手 方便一下 洗手间 卫生间 员工区 厕所',
  MJ8:'补电 电池 电源 充电 插头 接电 续航 电量',
  VJ1:'触感铺装 地面凸起 盲文砖 引路线 导向砖 触感条纹 寻路杖',
  VJ2:'扶梯 有声提示 方向提示音 语音提示',
  VJ3:'月台边缘 黄色警戒线 警示凸条',
  VJ4:'声响提示 提示音 语音提示 蜂鸣 声音方向',
  VJ5:'凸字牌 盲文 标识牌 手摸文字',
  VIn1:'触摸地图 触感地图 平面图 手指摸读 立体地图 凸字地图 车站布局图',
  HJ1:'听觉辅助 人工耳蜗 感应环路 磁感应 助听器 环回 线圈',
  HJ2:'电子屏 屏幕 屏显 文字通知 文字消息 到站字幕 视觉信息 电子公告 看文字',
  HJ3:'闪烁提示 线路指示灯 发光线路图',
  HJ6:'液晶屏 电子信息台 车站资讯台',
  HIn1:'纸笔 书写交流 咨询卡 笔谈 沟通卡',
};

const category:Record<string,string>={
  AJ1:'entrance',AJ2:'ramp',AJ3:'lift',AJ4:'lift',AJ5:'lift',AJ8:'lift',
  MJ1:'gate',MJ2:'boarding',MJ3:'space',MJ4:'toilet',MJ5:'toilet',MJ6:'toilet',MJ8:'charge',
  VJ1:'vision',VJ2:'vision',VJ3:'vision',VJ4:'vision',VJ5:'vision',VIn1:'vision',
  HJ1:'hearing',HJ2:'display',HJ3:'hearing',HJ6:'display',HIn1:'hearing',
};

function grams(text:string){
  const out=new Map<string,number>();
  for(const word of zh(text).match(/[\u4e00-\u9fff]{2,}/g)??[]){
    for(let i=0;i<word.length-1;i++){
      const key=word.slice(i,i+2);
      out.set(key,(out.get(key)||0)+1);
    }
  }
  return out;
}
const frequency=new Map<string,number>();
const index=Object.keys(labels).map(key=>{
  const terms=grams(labels[key]+' '+(descriptors[key]||''));
  for(const term of terms.keys())frequency.set(term,(frequency.get(term)||0)+1);
  return {key,terms,length:[...terms.values()].reduce((a,b)=>a+b,0)};
});
const average=index.reduce((n,r)=>n+r.length,0)/index.length;

// BM25 over the 36 categories. Avoid selecting a category from terms that
// merely restate location, profile, or fare area. Abstain on ambiguous hits.
export function catalogSearch(text:string) {
  const question=grams(zh(text).replace(/检票口[内外]|港铁|香港|车站|地铁|轮椅|付费区|出站|闸外|闸内|电动|进站|进闸|出入口|站台|月台|无障碍|升降机|管理|需要|帮助|协助|信息|通道|车厢|联系站员|设备|设施|服务|线路/g,' '));
  const k1=1.2,b=.75;
  const ranked=index.map(({key,terms,length})=>{
    let score=0;
    for(const word of question.keys()){
      const count=terms.get(word);
      if(!count)continue;
      const df=frequency.get(word)!;
      const idf=Math.log(1+(index.length-df+.5)/(df+.5));
      score+=idf*count*(k1+1)/(count+k1*(1-b+b*length/average));
    }
    return {key,score,topic:category[key]};
  }).filter(r=>r.score>0).sort((a,b)=>b.score-a.score);
  const best=ranked[0];
  const other=ranked.find(r=>r.topic!==best?.topic);
  const topic=best?.topic && best.score>=1.75 && (!other || best.score>=other.score*1.2)?best.topic:undefined;
  return {topic,scores:new Map(ranked.map(r=>[r.key,r.score]))};
}
