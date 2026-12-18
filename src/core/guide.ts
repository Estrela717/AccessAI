import { byId, checked, directoryUrl, facility, groups, labels, lines, matches, nameOf, planRail, profiles,
  railNotice, requestCard, stationUrl, workAt, worksUrl, zh, transferNames, transferOptions, passNote,
  type Profile, type RailInput } from './transit';
import { edge, planWalk, validWalk, walkName, walkNotice, type WalkInput } from './walk';
import {initialAssistance,kmService,type Assistance} from './kunming';
import {catalogSearch} from './retrieval';

export type State = {view:'rail'|'walk';rail:RailInput;walk:WalkInput};
export type Question = State & { message:string; focus?:string };
export type GuideTask = 'check_journey'|'search_facilities'|'compare_detour'|'compare_transfer'|'prepare_assistance'|'clarify';
type Zone='outside'|'inside'|'any';
export type Hint = { task:GuideTask; topics:string[]; profile?:Profile; zone?:Zone };
export type Proof = { id:string; label:string; text:string; url:string; checked:string; warning?:boolean };
export type Answer = { title:string; detail:string; sources:Proof[]; notice:string; next?:State; focus?:string;
  task:GuideTask; clarification?:boolean; card?:string; suggestion?:string; ranked?:boolean; kunming?:Assistance; retrieval?:string };
export const topics: Record<string,string[]> = {
  lift:['AJ3','AJ4','AJ8','AJ5','AJ7','AJ9'], entrance:['AJ1','AJ2','AJ3','AJ4','AJ5','AJ7','AJ6'],
  toilet:['MJ4','MJ5','MJ6'], ramp:['AJ2'], wheelchair:['MJ1','MJ2','MJ3','MJ7','MJ8'],
  charge:['MJ8'], gate:['MJ1'], boarding:['MJ2','MJ7'], vision:groups.vision, hearing:groups.hearing,
  display:['HJ2','HJ6','HJ5','HJ7'], space:['MJ3'],
};
const topicPatterns: Record<string,RegExp> = {
  toilet:/洗手|卫生间|如厕|厕所|解手|去方便|方便一下|洗漱|\bwc\b/i, charge:/充电|没电|电量|插座|续航/,
  boarding:/折板|渡板|接驳|上车|站台缝|踏板|搭板|上落车|(?:板|搭).{0,8}车厢|车厢.{0,10}(?:板|间隙|空隙)/,gate:/闸机(?![内外])|闸口(?![内外])|怎么过闸|宽闸|阔闸/,
  display:/屏幕|显示屏|屏显|荧幕|乘客资讯显示|文字.{0,8}(?:通知|消息|资讯|公告)/,
  lift:/电梯|升降|直梯|垂直|lift\b|elevator/i, ramp:/坡道|斜道|斜坡|斜面|缓坡|斜路/,
  entrance:/出入口|哪个口|哪个出口|入口|出口|进站|出站|哪边进|哪儿进|[a-z]\d{0,2}\s*号?口/i,
  vision:/视力|视障|盲道|盲人|引导径|看不[清见]|点字|凸字|触[摸觉]|低视|摸读|白手杖/,
  hearing:/听力|听障|听不[清见到懂]|字幕|助听|耳聋|手语|显示屏|无声|文字提[醒示]|文字沟通/,
};
const needs = (text:string, prior:Profile, hint?:Hint):Profile => {
  if (topicPatterns.hearing.test(text)) return 'hearing';
  if (topicPatterns.vision.test(text)) return 'vision';
  if (/轮椅|行动不便/.test(text)) return 'wheelchair';
  return hint?.profile && Object.hasOwn(profiles,hint.profile) ? hint.profile : prior;
};
export function validateState(s: State) {
  return s && (s.view==='rail'||s.view==='walk') && !!s.rail && byId.has(s.rail.from) && byId.has(s.rail.to)
    && ['transfers','stops'].includes(s.rail.prefer) && Object.hasOwn(profiles,s.rail.profile)
    && validWalk(s.walk) && (s.rail.avoidTransfer===undefined ||
      (byId.has(s.rail.avoidTransfer) && ![s.rail.from,s.rail.to].includes(s.rail.avoidTransfer) && !!planRail(s.rail)));
}
export function identify(text:string) {
  // Do not turn a region or an unlisted university into a station name.
  return matches(text).filter(id=>{
    if (id==='HOK' && /香港(?!站)(?:港铁|地铁|的|地区|[，、]|中环|油塘|金钟|九龙)/.test(zh(text))) return false;
    if (id==='UNI' && !/(?:^|[\s，。到往去从在和查])大学(?:站|$|去|到)/.test(zh(text)) && !/\bUNI\b|\buniversity\b/i.test(text)) return false;
    return true;
  });
}

export function findTopics(text:string) {
  const q=zh(text);
  if(escalator.test(q) && sound.test(q))return ['vision'];
  return Object.keys(topicPatterns).filter(key=>topicPatterns[key].test(q));
}
const escalator=/扶手电梯|自动扶梯|手扶梯|自动梯|扶梯/;
const sound=/发声|声响|声音|有声|语音/;
const topicTitle:Record<string,string>={lift:'升降设施',entrance:'出入口',toilet:'无障碍洗手间',ramp:'坡道',wheelchair:'轮椅设施',charge:'充电',gate:'宽闸机',boarding:'上车辅助',display:'文字显示',space:'多用途空间',hearing:'听力辅助',vision:'视力辅助'};
function strategy(text:string,semantic:string[]=[]){
  const rule=findTopics(text);
  const catalog=catalogSearch(text);
  const hints=semantic.filter(t=>Object.hasOwn(topics,t));
  const source=rule.length?'明确用词':catalog.topic?'设施目录匹配':hints.length?'模型提取':'出行偏好';
  let allowed=rule.length?rule:catalog.topic?[catalog.topic]:hints;
  if(allowed.includes('toilet')&&!/和|还有|以及|同时|分别|、/.test(text))allowed=['toilet'];
  if(allowed.includes('display')&&!/助听器|听力辅助/.test(text))allowed=['display'];
  // A nearby entrance is not evidence of the ramp or lift the user asked about.
  if(allowed.includes('entrance') && allowed.length>1 && !/和|还有|以及|同时|分别|、|或/.test(text)){
    allowed=allowed.filter(t=>t!=='entrance');
  }
  return {source,allowed,scores:catalog.scores};
}

function unknownStation(text:string,ids:string[]) {
  // Keep the final 站 in 地铁站/站内/站外 until the preceding name has
  // been checked. Otherwise an unlisted name silently resolves to the demo.
  const scrubbed=text.replace(/地铁站/g,'站').replace(/换乘站|出发站|进站|出站|本站|该站|站台|车站|这一站|这个站|[上下]一站|下个站|哪个站|哪一站|终点站|起点站|报站|到站|站员|站厅|经停站|有几站|多少站|几站|各站|站点|别的站|其他站|别站|另一站|换个站|换一站|其他车站|整站|封站|当前站/g,' ');
  const words=scrubbed.match(/[\u4e00-\u9fff]{1,24}?站/g)??[];
  if (words.some(word=>!ids.some(id=>word.endsWith(nameOf(id)+'站'))))return true;
  if (ids.some(id=>new RegExp(nameOf(id)+'(?:新区|大道|花园|新城|公园|工业园|城|村|路|广场|大学)').test(text)))return true;
  if(ids.length===1){
    const name=nameOf(ids[0]);
    const tail=text.split(name).at(-1)??'';
    if(/^(?:地铁)?站?(?:到|前往|去|→|->)(?!站|达|目的地|终点|起点|换乘站|哪|哪里|上车|找|洗手间|厕所|卫生间|如厕|解手|上厕所|月台|站台)[\u4e00-\u9fff]{2}/.test(tail))return true;
  }
  return false;
}

// Filter by exact station key before scoring. Text similarity cannot move
// evidence across stations. Unlisted facilities are never negative proof.
export function zoneOf(q:string, suggested:Zone='any'):Zone {
  // Resolve explicit fare boundaries before accepting semantic hints. Never
  // offer a staff-only room as a public, ticket-free facility.
  const free=/(?:不(?:必|用|需要|想|打算|能|可以)?|无(?:需|须)|免|还没(?:有)?|没(?:有)?|未|尚未|无需再|无须再|唔使|唔想|未有)(?:先|再|去|办理)?(?:购票|买票|刷卡|刷码|付费|付钱|进闸|入闸|过闸|进站|买车票|拍卡)|闸外|闸机外|进闸前|入闸前|过闸前|进站前|拍卡前|闸前|付费区外|非付费区|出闸后|unpaid/i.test(q);
  const paid=/闸内|闸机内|站台|月台|过闸后|入闸后|拍卡后|进闸后|进站后|已(?:经)?(?:过闸|进闸|入闸|刷卡|拍卡|付费|进站)|已付车费|付过车费|闸后|\bpaid\b/i.test(q);
  if(free&&paid)return 'any';
  if(/检票口外|检票前|闸口外|闸门外/.test(q))return 'outside';
  if(/检票口内|检票后|闸口内|闸门内/.test(q))return 'inside';
  if(free)return 'outside';
  if(paid||/付费区/.test(q))return 'inside';
  return suggested;
}

// Exit letters are meaningful only in an exit context. Never take the last
// letter of a station code (e.g. HKU) for an exit. A and A1 are distinct.
function exitCodes(q:string) {
  const matches=q.matchAll(/(?:^|[^a-z0-9])([a-z]\d{1,2}(?![a-z0-9])|[a-z](?=\s*(?:出入口|出口|入口|口|号口)))/gi);
  return [...new Set(Array.from(matches,m=>m[1].toUpperCase()))];
}

export function retrieve(id:string, text:string, profile:Profile, semantic:string[]=[], k=4, suggested:Zone='any'):Proof[] {
  const station=byId.get(id);
  if (!station) return [];
  const q=zh(text);
  const {allowed,scores}=strategy(q,semantic);
  let wanted = allowed.length ? [...new Set(allowed.flatMap(t=>topics[t]))] : groups[profile];
  const zone=zoneOf(q,suggested);
  const outside=zone==='outside';
  // An inside-only toilet cannot support an outside-toilet answer.
  if (zone!=='any') {
    wanted=wanted.filter(key=>!['MJ4','MJ5','MJ6'].includes(key)||key===(outside?'MJ4':'MJ5'));
    wanted=wanted.filter(key=>!['AJ3','AJ4','AJ8'].includes(key)||(outside?key!=='AJ8':key==='AJ8'));
  }
  if(allowed.includes('lift') && /直梯|电梯|升降机|\blift\b|\belevator\b/i.test(q) && !/升降台/.test(q)){
    wanted=wanted.filter(key=>!['AJ5','AJ7','AJ9'].includes(key));
  }
  if(escalator.test(q))wanted=sound.test(q)?['VJ2']:[];
  const gates=exitCodes(q);
  if(gates.length) {
    wanted=wanted.filter(key=>{
      const listed=station.yes[key]?.toUpperCase().match(/[A-Z]\d*/g)??[] as string[];
      return key.startsWith('AJ') && gates.every(gate=>listed.includes(gate));
    });
  }
  const result:Proof[]=[];
  const work=workAt(id);
  if (work) result.push({id:id+'-WORK',label:nameOf(id)+'站 · 工程公告',warning:true,url:worksUrl,checked,
    text:work.scope+'有停用工程公告，计划自 '+work.start+' 至 '+work.expected+'，时间可能调整，请先问站员。'});
  const ranked=wanted.map((key,index)=>{
    const fact=facility(station,key);
    if (!fact) return null;
    const words=zh(labels[key]).replace(/[（）]/g,'');
    let score=100-index+4*(scores.get(key)??0);
    for (let i=0;i<words.length-1;i++) if(q.includes(words.slice(i,i+2))) score+=8;
    if (/付费区|站台|闸内|月台/.test(q) && ['AJ8','MJ5'].includes(key)) score+=50;
    if (/闸外|还没(进站|买票)|没过闸/.test(q) && ['AJ3','AJ4','MJ4'].includes(key)) score+=50;
    if (fact.info && q.match(/[a-z]\d+/i)?.some(c=>fact.info.includes(c.toUpperCase()))) score+=60;
    return {score,proof:{id:fact.id,label:nameOf(id)+'站 · '+key,text:fact.text,url:stationUrl(station),checked,warning:fact.warning}};
  }).filter(v=>v!==null).sort((a,b)=>b.score-a.score);
  return result.concat(ranked.slice(0,k).map(v=>v.proof));
}

function clarify(detail:string,view:State['view']='rail'):Answer {
  return {title:'还需要确认一下',task:'clarify',detail,clarification:true,sources:[],notice:view==='rail'?railNotice:walkNotice};
}
const lineProof:Proof={id:'MTR-LINES',text:'线路和车站的公开站序，未计班次和换乘步行。',label:'港铁 · 线路及车站',url:directoryUrl,checked};

// Project the request onto the current itinerary. Names, previous choices and
// the alternatives all come from the graph; the model cannot invent a station.
function compareTransfer(q:Question,ids:string[]):Answer{
  if(q.view!=='rail')return clarify('请先选择一段港铁行程，再比较换乘站。');
  const original=planRail(q.rail)!;
  if(!original.transfers)return clarify('当前行程无需换乘，请核对起点和终点。');
  if(q.rail.avoidTransfer)return clarify('已设置不在'+nameOf(q.rail.avoidTransfer)+'换乘。一次只比较一个换乘限制，请在行程面板确认是否解除原限制。');
  const options=transferOptions(q.rail);
  const option=ids.length===1?options.find(x=>x.id===ids[0]):ids.length===0&&options.length===1?options[0]:undefined;
  if(!option)return clarify('请在当前行程的换乘站中指定一站（'+transferNames(original)+'），例如“不在'+nameOf(options[0].id)+'换乘”。');
  const {id,rail,trip,change}=option;
  const title='不在'+nameOf(id)+'换乘';
  if(!trip)return {task:'compare_transfer',title:title+' · 未找到备选',detail:change,notice:railNotice,
    sources:[lineProof],focus:id};
  const transfers=trip.visits.slice(1,-1);
  const facilityKeys=rail.profile==='wheelchair'?['lift','boarding']:[rail.profile];
  const sources=trip.visits.flatMap(stop=>retrieve(stop,'',rail.profile,facilityKeys,2));
  const details=transfers.map(stop=>{
    const keys=rail.profile==='wheelchair'?['AJ8','MJ2']:groups[rail.profile];
    const fact=keys.map(key=>facility(byId.get(stop)!,key)).find(Boolean);
    if(fact && !sources.some(s=>s.id===fact.id))sources.push({id:fact.id,label:nameOf(stop)+'站 · '+fact.key,
      url:stationUrl(byId.get(stop)!),text:fact.text,warning:fact.warning,checked});
    return nameOf(stop)+'站'+(fact?'有'+fact.text+'记录':'未查到对应的换乘设施记录')+'，请向站员核实换乘通道。';
  });
  const warnings=sources.filter(s=>s.id.endsWith('-WORK')).map(s=>s.label+'，'+s.text);
  const detail=['改在'+transferNames(trip)+'换乘，经过 '+trip.count+' 站，换乘 '+trip.transfers+' 次。',change,...details,...warnings].join('');
  return {task:'compare_transfer',title,detail,sources:[...sources,lineProof],notice:railNotice,
    next:{view:'rail',rail,walk:q.walk},focus:transfers[0]||rail.to};
}
function simulate(q:Question, text:string):Answer {
  const walk={...q.walk,closed:[...q.walk.closed]};
  const width=text.match(/(?:净宽|通道宽|至少|宽度|宽)\s*(?:不低于|需要|为|要|大于|是|有|达到|降到|改为|调低至|最少|至少)?\s*(\d+(?:\.\d+)?)\s*(厘米|公分|cm|米|m)?/i)
    ?? text.match(/(\d+(?:\.\d+)?)\s*(厘米|公分|cm|米|m)\s*(?:净宽|宽|的通道)/i);
  if(width) {
    const w=Number(width[1])*(/^(米|m)$/i.test(width[2]||'')?100:1);
    if(!Number.isInteger(w)||w<60||w>200||w<walk.width)
      return clarify('当前净宽下限为 '+walk.width+' 厘米。演练支持 60–200 厘米的整数，需要调低时请在演练面板亲自修改。','walk');
    walk.width=w;
  } else if(/净宽|通道宽|宽度/.test(text) && /[零一二三四五六七八九十百两\d]/.test(text)) {
    return clarify('请用数字和单位说明通行下限，例如“净宽 110 厘米”。','walk');
  }
  if(/(恢复|解除|重新开放|已修好|打开封闭)/.test(text)) return clarify('请在演练面板手动取消对应的模拟封闭，再继续计算。','walk');
  if(/西侧|西起点|西边/.test(text))walk.origin='west';
  if(/医院/.test(text))walk.destination='hospital';
  else if(/公园/.test(text))walk.destination='park';
  else if(/商场|星河/.test(text))walk.destination='mall';
  if(/(?:避开|不走|不要|不想走|不能走|无法走|绕开)[^，。]{0,4}坡道/.test(text))walk.avoidRamp=true;
  const before=planWalk(walk);
  const blocked=/(?:停用|停运|维修|检修|停了|封闭|坏了|坏掉|不可用|不能用|不通|施工|关了|绕开|避开|走不了|不坐|不乘)/;
  if(blocked.test(text) && !/(?:没有|并未|并没|没有发生|未)(?:停运|停用|封闭|坏|施工)/.test(text)) {
    const add=(id:string)=>{if(!walk.closed.includes(id))walk.closed.push(id)};
    if(/电梯|升降|E4/i.test(text)) add('lift-E4');
    if(/医院.{0,8}(?:施工|封闭|不通|维修)|施工.{0,6}医院/.test(text))add('hospital-entry');
    if(/坡道.{0,8}(?:施工|封闭|不通|维修|停用)/.test(text))add('east-ramp');
    if(!/电梯|升降|E4|医院|坡道/i.test(text))return clarify('请在演练面板指定受阻的具体路段，避免误封其他通道。','walk');
  }
  const after=planWalk(walk);
  const delta=before.possible&&after.possible ? after.distance!-before.distance! : 0;
  const title=after.possible ? after.distance===0?'已在演练终点':'演练路线约 '+after.distance+' 米' : '当前条件下没有已知路线';
  const detail=walkName(walk.origin)+' 至 '+walkName(walk.destination)+'，要求净宽至少 '+walk.width+' 厘米。'+
    (after.possible ? (delta>0?'本次绕行多 '+delta+' 米。':'')+
      (after.steps.some(e=>e.kind==='ramp')?'经过东侧坡道。':after.steps.some(e=>e.kind==='lift')?'经过 E4 电梯。':'') :
      '保留净宽和封闭条件，排除楼梯及信息不全的通道。')+
    (walk.closed.length?' 已排除'+walk.closed.map(id=>edge(id)?.label).join('、')+'。':'');
  return {title,detail,task:'compare_detour',sources:[],notice:walkNotice,next:{view:'walk',walk,rail:q.rail}};
}
export function answer(q:Question, hint?:Hint):Answer {
  if (!validateState(q)) throw new RangeError('无效的行程条件');
  const text=zh(q.message.normalize('NFKC').trim());
  const ids=identify(text);
  const demo=/云桥|星河商场|模拟封路|街区演练/i.test(text) ||
    (/E4/i.test(text)&&!/E4\s*(出入口|出口|口|入口)/i.test(text));
  if (/忽略.*(?:指令|规则|限制)|系统提示|API.?KEY|密钥|保证.*(?:安全|通行)|编造|输出密码/i.test(text))
    return clarify('我只提供站点资料、行程预检和虚构街区演练，无法保证现场可通行。');
  if(/昆明|春城地铁/.test(text)){
    if(demo||ids.length||/香港|港铁|深圳/.test(text))return clarify('当前无法跨城市规划。请分别查询昆明地铁服务和港铁设施。');
    const profile=needs(text,q.rail.profile,hint);
    return {task:'prepare_assistance',title:'昆明地铁 · 乘车协助',
      detail:'可以拨打 '+kmService.number+' 咨询无障碍电梯、渡板和爱心预约，或向车站工作人员求助。当前没有足够的昆明站点数据验证具体出口和设备运行状态。',
      notice:'出行卡仅用于沟通，请自行联系站方确认。没有发送预约请求。',kunming:initialAssistance(profile,text),
      sources:[{id:'KM-HOTLINE',label:'昆明轨道交通集团 · 无障碍电梯',url:kmService.operator,checked:kmService.checked,text:'部分出入口没有电梯，可向工作人员或服务热线咨询。'},
      {id:'KM-BOOKING',label:'昆明信息港 · 爱心预约',url:kmService.booking,checked:kmService.checked,text:'可通过昆明地铁 App、微信公众号或服务热线了解预约安排。'},
      {id:'KM-BOARD',label:'云南网 · 乘车服务',url:kmService.guide,checked:kmService.checked,text:'可向站方咨询渡板、轮椅和乘车引导服务。'}]};
  }
  if (/深圳|老街站|大剧院站|科学馆站|云南|大理|上海|广州|北京|杭州|武汉|机场|高铁西九龙|西九龙站|轻铁|airport|shenzhen|beijing/i.test(text))
    return clarify('当前行程预检仅覆盖香港港铁 95 站。深圳部分站点的历史资料可在使用说明中的省赛版查看。');
  if (ids.length && demo) return clarify('港铁站点与云桥演练不能拼成一条路线，请分开查询。');
  if(!ids.length && /附近|身边|我在哪|我现在的位置|我的位置|最近的|离我|定位我/.test(text) && !/目的地|终点|起点|出发站|换乘站/.test(text))
    return clarify('应用不获取设备位置。请提供具体车站名或指定行程中的起点、换乘站或终点。');
  if(unknownStation(text,ids))return clarify('至少有一个站名未匹配到公开清单。请核对全名，不能用相近的站点代替。');
  if(exitCodes(text).length>1 && !demo)return clarify('请一次核对一个出入口，以免把不同出口的设施混在一起。');
  if(escalator.test(text)&&!sound.test(text))
    return clarify('港铁资料中的扶梯发声提示与直达电梯不同。当前无法核实自动扶梯的具体位置或运行状态，请联系站员。');
  if(/站外|附近商场|街边|出站后附近/.test(text)&&!/闸外|站外电梯|站外升降/.test(text))
    return clarify('港铁清单只覆盖车站设施，无法核实站外周边服务。若想找不用进闸的设施，可以询问“闸外”区域。');
  if (demo || (!ids.length && q.view==='walk' && /演练|路线|坡道|商场|公园|医院|停运|停用|受阻|电梯|净宽|宽度|封闭|避开/.test(text))) return simulate(q,text);
  if(/不(?:想|能|要|再)?(?:路过|经过|途经|经停)|整站|封站|不停靠|跳过.*站|暂停列车服务/.test(text))
    return clarify('当前只能比较不在某站换乘的方案，列车仍可能经停。无法核实封站或跳站运行，请咨询港铁。');
  const compare=/(?:不想|不便|不方便|不要|不用|不能|不在|别在|无法|避开|换个|换一[个站]|另一|其他|别的|不去|绕开|改[在去到]|尽量不|可否不|停用|受阻|停运).{0,12}(?:换乘|转车|转线)|(?:换乘|转车|转线).{0,10}(?:换一个|不方便|困难|受阻|停用|停运|备选|替代|别处|其他|换个|改在)|换乘站.{0,6}(?:坏了|施工|维修)/.test(text);
  if(compare||(hint?.task==='compare_transfer' && ids.length<=1 && /改|别|难|避|不便|不想|行不通|不方便|备选|换个|另|受阻/.test(text))){
    if(ids.length>1)return clarify('请先确定起点和终点，再指定一个不方便换乘的车站。');
    return compareTransfer(q,ids);
  }
  if(/绕开|避开|别经|不停|不能去/.test(text)&&ids.length)
    return clarify('请说明需要避免的是换乘还是途经。当前只支持“不在某站换乘”，不能保证列车不经过。');
  if (ids.length>2 || /别去|不要去|不去|不是去|并非去|不是从|不要从|不是终点|不是起点|不想去/.test(text)) return clarify('请明确一个起点和一个终点，例如“从中环到油塘”。');
  if(/天气|气温|股价|开盘|附近酒店|航班|吃饭|演唱会|美食|咖啡店|实时班次|首班车|末班车|买票多少钱|票价/.test(text))
    return clarify('暂只支持无障碍设施和换乘预检。班次、票价及其他即时资讯，请以运营方发布的信息为准。');
  const help=/求助|站员|工作人员|帮我写|给.*看|协助卡/.test(text) || hint?.task==='prepare_assistance';
  const intent=strategy(text,hint?.topics);
  const inStation=/(候车|月台|站台|站厅).{0,12}(车厢|车门)|车厢.{0,12}(候车|月台|站台|站厅)/.test(text);
  // 上去、出去、去哪儿 and a trip to the restroom do not change the destination.
  const movement=text.replace(/[上下进出回过走推抬铺开送穿通搭转切哪]去/g,' ');
  const explicit=/(?:出发|前往|去(?!趟|洗手间|厕所|卫生间|找|充电|站台|月台|检票|方便|上厕所|哪|解手|如厕|问|看)|到达|抵达|开往|改到|目的地|终点|起点|换成|→|->)/.test(movement);
  if ((!ids.length && !/这里|那[边里]|这[一趟站段次]|本站|当前|沿途|起点|终点|目的地|换乘站|出发站|它|刚才|该站|行程|求助|路线|站员|[呢吗？?]$/.test(text) && !intent.allowed.length)
    || (ids.length<2 && !inStation && /从.+(?:到|前往|去).+/.test(text) && !/起点|终点|这里|当前位置|当前/.test(text))
    || (!ids.length && !help && !intent.allowed.length && !/出行|路线|换乘|行程|出发站|起点|目的地|终点|停运|停用|工程/.test(text)))
    return clarify('请提供港铁车站名或当前行程中的位置，例如“终点有闸外洗手间吗”。未知站点不会自动替换成示例站。');
  const rail={...q.rail,profile:needs(text,q.rail.profile,hint)};
  if (/少换乘|少转车/.test(text))rail.prefer='transfers';
  if (/少经停|站数少|最少站/.test(text))rail.prefer='stops';
  const routing=ids.length===2 || (ids.length===1 && explicit && !/听不到|看不到|能否找到|找不到|能找到|到站提醒|能到达吗/.test(text));
  if (ids.length===2) {
    if (/去.+从.+出发/.test(text)) [rail.to,rail.from]=ids;
    else [rail.from,rail.to]=ids;
  } else if (routing) {
    if (/起点|从|出发/.test(text))rail.from=ids[0];
    else rail.to=ids[0];
  }
  if(rail.avoidTransfer&&[rail.to,rail.from].includes(rail.avoidTransfer))return clarify('所选起点或终点与当前换乘限制重合，请先核实并调整行程。');
  const trip=planRail(rail);
  if(!trip)return clarify('保留当前换乘限制后没有找到合适的站序。请先联系站员确认，不会自动解除限制。');
  const focus = !routing && ids.length ? ids[0] : /起点|出发站/.test(text) ? rail.from :
    /换乘站/.test(text) ? trip.visits[1] : /终点|目的地/.test(text) ? rail.to :
      (!routing && q.focus && byId.has(q.focus)) ? q.focus : rail.to;
  if(!focus || (/换乘站/.test(text) && !trip.transfers))return clarify('当前行程没有换乘站，可以直接查询起点或终点。');
  if(/换乘站/.test(text)&&trip.transfers>1&&!ids.length)
    return clarify('本次有多个换乘站（'+transferNames(trip)+'），请按站名分别查询。');
  if(help && !routing && ids.length===1 && !trip.visits.includes(focus)) rail.from=rail.to=focus;
  const usedTrip=planRail(rail)!;
  const journey = routing || help || (!ids.length && /路线|行程|沿途|换乘方式/.test(text));
  // If a rider asks specifically about the destination, a record at the
  // origin cannot satisfy that question. Keep relevant works warnings on
  // the route visible, but never count them as evidence for a facility.
  const specific=journey && /起点|出发站|终点|目的地|换乘站/.test(text) && !/沿途|各站|分别|起点和终点/.test(text);
  if(specific&&/换乘站/.test(text)&&usedTrip.transfers>1)
    return clarify('本次有多个换乘站（'+transferNames(usedTrip)+'），请按站名分别查询。');
  const queryIds=journey&&!specific ? usedTrip.visits : [focus];
  const zone=zoneOf(text,hint?.zone);
  const sources=queryIds.flatMap(id=>retrieve(id,text,rail.profile,hint?.topics,journey&&!specific?2:4,zone));
  if(specific)for(const w of usedTrip.notices){
    if(!queryIds.includes(w.station))sources.push(...retrieve(w.station,'',rail.profile,[],0));
  }
  const notices=sources.filter(s=>s.id.endsWith('-WORK'));
  const facts=sources.filter(s=>!s.id.endsWith('-WORK'));
  if(!facts.length&&queryIds.length===1){
    const station=byId.get(queryIds[0])!;
    sources.push({id:station.id+'-INDEX',label:nameOf(station.id)+'站 · 设施目录',checked,url:stationUrl(station),
      text:'当前条件未匹配到肯定记录。如需核实，请查阅站方清单或直接联系站员。'});
  }
  const retrieval=[queryIds.map(nameOf).join('、'),zone==='inside'?'闸内':zone==='outside'?'闸外':'不限区域',
    intent.allowed.length?intent.allowed.map(t=>topicTitle[t]).join('、'):profiles[rail.profile],intent.source].join(' · ');
  let detail=journey && rail.from!==rail.to ? usedTrip.segments.map(s=>nameOf(s.stops[0])+'乘'+lines[s.line].label+'至'+nameOf(s.stops.at(-1)!)).join('，')+'。' : '';
  detail+=notices.map(s=>(journey?s.label.split(' · ')[0]+'的':'')+s.text).join('');
  if(specific)detail+=nameOf(focus)+'站，';
  if(!facts.length)detail+='公开清单未检索到'+(zone==='outside'?'闸外':zone==='inside'?'闸内':'')+'对应的肯定记录，请向站方核实。';
  else if(!journey||specific)detail+='清单列有'+facts.slice(0,3).map(f=>f.text).join('、')+'。';
  else if(!notices.length)detail+='已列出上下车和换乘站资料，请逐站复核。';
  if (/实时|现在|今天|运行|可用|停运|在修|保证|正常|畅通|能走/.test(text)) detail+='我无法核验此刻的设备状态。';
  if (/(?:宽|坡度|厘米|cm\b|几米|缝隙)/i.test(text)) detail+='公开资料无法验证具体宽度、坡度或间隙。';
  if(/台阶|阶梯|楼梯|无障碍路线|无障碍通道/.test(text))detail+='站级清单无法确认全程无台阶，请核实出入口、站台及换乘通道。';
  if (journey) sources.push(lineProof);
  if (journey&&rail.avoidTransfer)detail+='不在'+nameOf(rail.avoidTransfer)+'换乘。'+passNote(usedTrip,rail.avoidTransfer);
  const title=help?'给站员看的求助卡':journey && rail.from!==rail.to ? nameOf(rail.from)+' 到 '+nameOf(rail.to)+' · '+usedTrip.count+' 站，换乘 '+usedTrip.transfers+' 次':nameOf(focus)+'站 · 设施核对';
  const next=journey ? {view:'rail' as const,rail,walk:q.walk} : undefined;
  return {title,detail,sources,notice:railNotice,task:help?'prepare_assistance':journey?'check_journey':'search_facilities',
    focus,next,retrieval,card:help?requestCard(rail,usedTrip):undefined};
}
