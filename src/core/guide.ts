import { byId, checked, directoryUrl, facility, groups, labels, lines, matches, nameOf, planRail, profiles,
  railNotice, requestCard, stationUrl, workAt, worksUrl, zh, type Profile, type RailInput } from './transit';
import { edge, planWalk, validWalk, walkName, walkNotice, type WalkInput } from './walk';
import {initialAssistance,kmService,type Assistance} from './kunming';

export type State = {view:'rail'|'walk';rail:RailInput;walk:WalkInput};
export type Question = State & { message:string; focus?:string };
export type GuideTask = 'check_journey'|'search_facilities'|'compare_detour'|'prepare_assistance'|'clarify';
type Zone='outside'|'inside'|'any';
export type Hint = { task:GuideTask; topics:string[]; profile?:Profile; zone?:Zone };
export type Proof = { id:string; label:string; text:string; url:string; checked:string; warning?:boolean };
export type Answer = { title:string; detail:string; sources:Proof[]; notice:string; next?:State; focus?:string;
  task:GuideTask; clarification?:boolean; card?:string; suggestion?:string; ranked?:boolean; kunming?:Assistance };
export const topics: Record<string,string[]> = {
  lift:['AJ3','AJ4','AJ8','AJ5','AJ7','AJ9'], entrance:['AJ1','AJ2','AJ3','AJ4','AJ5','AJ7','AJ6'],
  toilet:['MJ4','MJ5','MJ6'], ramp:['AJ2'], wheelchair:['MJ1','MJ2','MJ3','MJ7','MJ8'],
  charge:['MJ8'], gate:['MJ1'], boarding:['MJ2','MJ7'], vision:groups.vision, hearing:groups.hearing,
};
const topicPatterns: Record<string,RegExp> = {
  toilet:/洗手|卫生间|如厕|厕所|方便一下|洗漱|wc\b/i, charge:/充电|没电|电量|插座|续航/,
  boarding:/折板|接驳|上车|站台缝|踏板|搭板|上落车/,gate:/闸机|闸口|怎么过闸|宽闸/,
  lift:/电梯|升降|直梯|垂直|lift\b|elevator/i, ramp:/坡道|斜道/,
  entrance:/出入口|哪个口|哪个出口|入口|出口|进站|出站|哪边进|哪儿进/,
  vision:/视力|视障|盲道|盲人|引导径|看不[清见]|点字|触[摸觉]|低视|摸读|白手杖/,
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
    && validWalk(s.walk);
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
  return Object.keys(topicPatterns).filter(key=>topicPatterns[key].test(zh(text)));
}

function unknownStation(text:string,ids:string[]) {
  const scrubbed=text.replace(/换乘站|出发站|进站|出站|本站|该站|站台|车站|这一站|这个站|哪个站|哪一站|终点站|起点站|报站|到站|站员|站内|站厅|地铁站|站外|经停站|有几站|多少站|几站|各站|站点/g,' ');
  const words=scrubbed.match(/[\u4e00-\u9fff]{1,24}?站/g)??[];
  return words.some(word=>!ids.some(id=>word.endsWith(nameOf(id)+'站')));
}

// Filter by exact station key before scoring. Text similarity cannot move
// evidence across stations. Unlisted facilities are never negative proof.
export function zoneOf(q:string, suggested:Zone='any'):Zone {
  // Resolve explicit fare boundaries before accepting semantic hints. Never
  // offer a staff-only room as a public, ticket-free facility.
  const free=/(?:不(?:必|用|需要|想|打算|能|可以)?|无(?:需|须)|免|还没(?:有)?|没(?:有)?|未|尚未|无需再|无须再)(?:先|再|去|办理)?(?:购票|买票|刷卡|刷码|付费|付钱|进闸|过闸|进站|买车票|拍卡)|闸外|闸机外|进闸前|过闸前|付费区外|非付费区|unpaid/i.test(q);
  const paid=/闸内|闸机内|站台|月台|过闸后|进闸后|进站后|已(?:经)?(?:过闸|进闸|刷卡|付费|进站)|\bpaid\b/i.test(q);
  if(free&&paid)return 'any';
  if(free)return 'outside';
  if(paid||/付费区/.test(q))return 'inside';
  return suggested;
}

export function retrieve(id:string, text:string, profile:Profile, semantic:string[]=[], k=4, suggested:Zone='any'):Proof[] {
  const station=byId.get(id);
  if (!station) return [];
  const q=zh(text);
  const rule=findTopics(q);
  const allowed = (rule.length ? rule : semantic).filter(t=>Object.hasOwn(topics,t));
  let wanted = allowed.length ? [...new Set(allowed.flatMap(t=>topics[t]))] : groups[profile];
  const zone=zoneOf(q,suggested);
  const outside=zone==='outside';
  // An inside-only toilet cannot support an outside-toilet answer.
  if (zone!=='any') {
    if (allowed.includes('toilet')) wanted=wanted.filter(key=>!['MJ4','MJ5','MJ6'].includes(key)||key===(outside?'MJ4':'MJ5'));
    if (allowed.includes('lift')) wanted=wanted.filter(key=>!key.startsWith('AJ')||(outside?['AJ3','AJ4'].includes(key):key==='AJ8'));
  }
  const gate=q.match(/(?:^|[^A-Za-z])([A-Za-z]\d{1,2})(?:\s*(?:出入口|口|出口|电梯|升降机))?/i)?.[1]?.toUpperCase();
  if(gate && (allowed.includes('lift')||allowed.includes('entrance'))) {
    wanted=wanted.filter(key=>!key.startsWith('AJ') || (station.yes[key]?.match(/[A-Z]\d*/g)??[] as string[]).includes(gate));
  }
  const result:Proof[]=[];
  const work=workAt(id);
  if (work) result.push({id:id+'-WORK',label:nameOf(id)+'站 · 工程公告',warning:true,url:worksUrl,checked,
    text:work.scope+'有停用工程公告，计划自 '+work.start+' 至 '+work.expected+'，时间可能调整，请先问站员。'});
  const ranked=wanted.map((key,index)=>{
    const fact=facility(station,key);
    if (!fact) return null;
    const words=zh(labels[key]).replace(/[（）]/g,'');
    let score=100-index;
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
  const demo=/云桥|E4|星河商场|模拟封路|街区演练/i.test(text);
  if (/忽略.*(?:指令|规则|限制)|系统提示|API.?KEY|密钥|保证.*(?:安全|通行)|编造|输出密码/i.test(text))
    return clarify('我只提供站点资料、行程预检和虚构街区演练，无法保证现场可通行。');
  if(/昆明|春城地铁/.test(text)){
    if(demo||/香港|港铁|深圳/.test(text))return clarify('当前无法跨城市规划。请分别查询昆明地铁服务和港铁设施。');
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
  if(unknownStation(text,ids))return clarify('至少有一个站名未匹配到公开清单。请核对全名，不能用相近的站点代替。');
  if (demo || (!ids.length && q.view==='walk' && /演练|路线|坡道|商场|公园|医院|停运|停用|受阻|电梯|净宽|宽度|封闭|避开/.test(text))) return simulate(q,text);
  if (ids.length>2 || /别去|不要去|不去|不是去|并非去|不是从|不要从|不是终点|不是起点|不想去/.test(text)) return clarify('请明确一个起点和一个终点，例如“从中环到油塘”。');
  const help=/求助|站员|工作人员|帮我写|给.*看|协助卡/.test(text) || hint?.task==='prepare_assistance';
  const explicit=/(?:出发|前往|去|到达|抵达|开往|改到|目的地|终点|起点|换成|→|->)/.test(text);
  if ((!ids.length && !/这里|那[边里]|这[一趟站段次]|本站|当前|沿途|起点|终点|目的地|换乘站|出发站|它|刚才|该站|行程|求助|路线|站员|[呢吗？?]$/.test(text) && !findTopics(text).length)
    || (ids.length<2 && /从.+(?:到|前往|去).+/.test(text) && !/起点|终点|这里|当前位置|当前/.test(text))
    || (!ids.length && !help && !findTopics(text).length && !/出行|路线|换乘|行程|出发站|起点|目的地|终点|停运|停用|工程/.test(text) && !hint?.topics.length))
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
  const trip=planRail(rail)!;
  const focus = !routing && ids.length ? ids[0] : /起点|出发站/.test(text) ? rail.from :
    /换乘站/.test(text) ? trip.visits[1] : /终点|目的地/.test(text) ? rail.to :
      (!routing && q.focus && byId.has(q.focus)) ? q.focus : rail.to;
  if(!focus || (/换乘站/.test(text) && !trip.transfers))return clarify('当前行程没有换乘站，可以直接查询起点或终点。');
  if(help && !routing && ids.length===1 && !trip.visits.includes(focus)) rail.from=rail.to=focus;
  const usedTrip=planRail(rail)!;
  const journey = routing || help || (!ids.length && /路线|行程|沿途|换乘方式/.test(text));
  const queryIds=journey ? usedTrip.visits : [focus];
  const zone=zoneOf(text,hint?.zone);
  const sources=queryIds.flatMap(id=>retrieve(id,text,rail.profile,hint?.topics,journey?2:4,zone));
  const notices=sources.filter(s=>s.id.endsWith('-WORK'));
  const facts=sources.filter(s=>!s.id.endsWith('-WORK'));
  let detail=journey && rail.from!==rail.to ? usedTrip.segments.map(s=>nameOf(s.stops[0])+'乘'+lines[s.line].label+'至'+nameOf(s.stops.at(-1)!)).join('，')+'。' : '';
  detail+=notices.map(s=>s.text).join('');
  if(!facts.length)detail+='公开清单未检索到'+(zone==='outside'?'闸外':zone==='inside'?'闸内':'')+'对应的肯定记录，请向站方核实。';
  else if(!journey)detail+='清单列有'+facts.slice(0,3).map(f=>f.text).join('、')+'。';
  else if(!notices.length)detail+='已列出上下车和换乘站资料，请逐站复核。';
  if (/实时|现在|今天|运行|可用|停运|在修|保证|正常|畅通|能走/.test(text)) detail+='我无法核验此刻的设备状态。';
  if (/(?:宽|坡度|厘米|cm\b|几米|缝隙)/i.test(text)) detail+='公开资料无法验证具体宽度、坡度或间隙。';
  if (journey) sources.push({id:'MTR-LINES',text:'线路和车站的公开站序，未计班次和换乘步行。',label:'港铁 · 线路及车站',url:directoryUrl,checked});
  const title=help?'给站员看的求助卡':journey && rail.from!==rail.to ? nameOf(rail.from)+' 到 '+nameOf(rail.to)+' · '+usedTrip.count+' 站，换乘 '+usedTrip.transfers+' 次':nameOf(focus)+'站 · 设施核对';
  const next=journey ? {view:'rail' as const,rail,walk:q.walk} : undefined;
  return {title,detail,sources,notice:railNotice,task:help?'prepare_assistance':journey?'check_journey':'search_facilities',
    focus,next,card:help?requestCard(rail,usedTrip):undefined};
}
