import data from '../../data/transit.json';

export type Profile = 'wheelchair' | 'vision' | 'hearing';
export const profiles = { wheelchair: '轮椅出行', vision: '视力辅助', hearing: '听力辅助' } as const;
export type RailInput = { from: string; to: string; profile: Profile; prefer: 'transfers' | 'stops'; avoidTransfer?: string };
export interface Station {
  id: string; name: string; en: string; number: string; yes: Partial<Record<string, string>>;
}
export const checked = data.checked;
export const stations: Station[] = data.stations;
export const byId = new Map(stations.map(s => [s.id, s]));
export const directoryUrl = 'https://data.gov.hk/sc-data/dataset/mtr-data-routes-fares-barrier-free-facilities';
export const worksUrl = 'https://www.mtr.com.hk/ch/customer/services/lift_replacement.html';
export const credit = '资料来源及权利归属 · 香港特别行政区政府、香港铁路有限公司、DATA.GOV.HK';
export const stationUrl = (s: Station) => 'https://www.mtr.com.hk/ch/customer/services/free_search.php?station=' + s.number;
export const railNotice = '按公开站序和设施清单预检。换乘动线、班次及电梯运行情况请向站方确认。';
export const lines: Record<string, { label: string; color: string }> = {
  ISL: { label: '港岛线', color: '#0763bc' }, TKL: { label: '将军澳线', color: '#8351bf' },
  TWL: { label: '荃湾线', color: '#ce303d' }, EAL: { label: '东铁线', color: '#087ba9' },
  KTL: { label: '观塘线', color: '#007f50' }, TCL: { label: '东涌线', color: '#b65300' },
  SIL: { label: '南港岛线', color: '#657800' }, TML: { label: '屯马线', color: '#974135' },
  DRL: { label: '迪士尼线', color: '#af357b' },
};
const simplified: Record<string, string> = {
  '覽':'览','館':'馆','機':'机','場':'场','龍':'龙','羅':'罗','嶺':'岭','學':'学','圍':'围','東':'东',
  '紅':'红','會':'会','鐘':'钟','馬':'马','灣':'湾','鰂':'鲗','魚':'鱼','銅':'铜','鑼':'锣','環':'环',
  '營':'营','盤':'盘','堅':'坚','調':'调','藍':'蓝','觀':'观','頭':'头','鑽':'钻','黃':'黄','樂':'乐',
  '烏':'乌','恆':'恒','門':'门','車':'车','廟':'庙','顯':'显','徑':'径','啟':'启','臺':'台','錦':'锦',
  '茘':'荔','奧':'奥','運':'运','寶':'宝','將':'将','軍':'军','窩':'窝','興':'兴','長':'长','園':'园',
  '島':'岛','廳':'厅','層':'层','閘':'闸','區':'区','廣':'广','與':'与','離':'离','內':'内','號':'号',
  '鐵':'铁','線':'线','綫':'线','電':'电','廁':'厕','間':'间','輪':'轮','椅':'椅','礙':'碍','設':'设',
  '導':'导','輔':'辅','視':'视','聽':'听','覺':'觉','點':'点','圖':'图','櫃':'柜','檯':'台','對':'对',
  '應':'应','達':'达','轉':'转','換':'换','從':'从','幫':'帮','燈':'灯','隧':'隧','務':'务','員':'员',
  // Common passenger and facility terms in the Hong Kong inventory. Scope
  // is deliberately limited to transport vocabulary, not general translation.
  '發':'发','聲':'声','備':'备','動':'动','無':'无','衛':'卫','衞':'卫','檢':'检','問':'问','請':'请',
  '筆':'笔','談':'谈','麼':'么','這':'这','裡':'里','裏':'里','嗎':'吗','經':'经','過':'过','費':'费',
  '購':'购','買':'买','還':'还','沒':'没','進':'进','後':'后','當':'当','時':'时','現':'现','暫':'暂',
  '闊':'阔','寬':'宽','該':'该','聯':'联','緊':'紧','職':'职','並':'并','護':'护','驗':'验','預':'预',
  '開':'开','關':'关','閉':'闭','觸':'触','佈':'布','識':'识','別':'别','順':'顺','屬':'属','專':'专',
  '螢':'荧','資':'资','訊':'讯','迴':'回','摺':'折','攜':'携','邊':'边','語':'语','寫':'写',
  '壞':'坏','確':'确','認':'认','趕':'赶','響':'响','狀':'状','態':'态','繞':'绕','選':'选',
};
export const zh = (s: string) => Array.from(s, c => simplified[c] ?? c).join('');
export const nameOf = (id: string) => zh(byId.get(id)?.name ?? '');
export const labels: Record<string, string> = {
  AJ1:'同层出入口', AJ2:'坡道', AJ3:'闸外电梯', AJ4:'闸外电梯（非港铁管理）',
  AJ5:'轮椅升降台', AJ6:'轮椅辅助车', AJ7:'轮椅升降台（非港铁管理）', AJ8:'付费区电梯', AJ9:'垂直升降台',
  MJ1:'宽闸机', MJ2:'便携或活动折板', MJ3:'多用途空间', MJ4:'无障碍洗手间（闸外）', MJ5:'无障碍洗手间（付费区）',
  MJ6:'无障碍洗手间（员工专用区，需联系站员）', MJ7:'无障碍接驳服务（到站后联系站员安排）', MJ8:'电动轮椅充电插座',
  VJ1:'引导径（盲道）', VJ2:'扶梯发声提示', VJ3:'站台黄色凸条', VJ4:'发声器', VJ5:'点字板', VJ6:'高对比扶手',
  VJ7:'蜂鸣声', VJ8:'高对比栏障', VIn1:'触觉车站布置图', VIn2:'改装障碍物',
  HJ1:'感应环回系统', HJ2:'乘客资讯显示系统', HJ3:'闪灯路线图', HJ4:'动感行车路线图',
  HJ5:'列车上的资讯', HJ6:'液晶显示资讯台', HJ7:'车厢电视屏幕', HIn1:'咨询卡', HJ8:'列车上的资讯',
};
export const groups: Record<Profile, string[]> = {
  wheelchair: ['AJ3','AJ4','AJ8','AJ1','AJ2','AJ5','AJ6','AJ7','AJ9','MJ1','MJ2','MJ3','MJ4','MJ5','MJ6','MJ7','MJ8'],
  vision: ['VJ1','VIn1','VJ5','VJ3','VJ2','VJ4','VJ6','VJ7','VJ8','VIn2'],
  hearing: ['HJ1','HIn1','HJ2','HJ3','HJ4','HJ5','HJ6','HJ7','HJ8'],
};
export const lookup = (text: string) => {
  const query = zh(text.trim().replace(/站$/, '')).toLowerCase();
  return stations.filter(s => [nameOf(s.id),s.en,s.id].some(n => n.toLowerCase().includes(query)));
};
export function matches(text: string) {
  const q = zh(text.normalize('NFKC')).toLowerCase();
  const hits = stations.flatMap(({ id, en }) => {
    const code = new RegExp('(?:^|[^a-z0-9])(' + id + ')(?![a-z0-9])', 'ig');
    const positions = [nameOf(id), en.toLowerCase()].flatMap(n => {
      const at = /[a-z]/.test(n)?q.search(new RegExp('\\b'+n+'\\b')):q.indexOf(n);
      return at >= 0 ? [{id, at, size:n.length}] : [];
    });
    const m = code.exec(q);
    if (m) positions.push({id, at:m.index + m[0].length - id.length, size:id.length});
    return positions;
  });
  return hits.filter(h => !hits.some(t => t.at <= h.at && t.at+t.size >= h.at+h.size && t.size>h.size))
    .sort((a,b) => a.at-b.at).map(h => h.id).filter((id,i,arr) => arr.indexOf(id) === i);
}
export type Work = { station: string; scope: string; start: string; expected: string; keys: string[]; phone: string };
export const works: Work[] = [
  {station:'YAT',scope:'B2 出入口至地面电梯',start:'2026-06-22',expected:'2027 年第一季度',keys:['AJ3'],phone:'2927 3110'},
  {station:'DIS',scope:'大堂至站台电梯',start:'2026-07-27',expected:'2027 年第一季度',keys:['AJ8'],phone:'2983 6809'},
];
export const workAt = (id: string) => works.find(w => w.station === id);
export function facility(s: Station, key: string) {
  const info=s.yes[key];
  if (typeof info!=='string' || !Object.hasOwn(labels, key)) return null;
  const text = [labels[key], zh(info)].filter(Boolean).join(' · ');
  return {id:s.id+'-'+key, key, text, raw:(data.labels as Record<string,string>)[key], info,
    warning:workAt(s.id)?.keys.includes(key) ?? false};
}

export type Segment = { line:string; direction:string; stops:string[] };
export type Trip = { segments:Segment[]; count:number; visits:string[]; transfers:number; notices:Work[] };
type Arc = { to:string; route:number; terminus:string };
const graph = new Map(stations.map(s => [s.id, [] as Arc[]]));
for (const [route,{stops}] of data.lines.entries()) {
  stops.forEach((from,i) => {
    if (i>0) graph.get(from)!.push({to:stops[i-1],route,terminus:stops[0]});
    if (i<stops.length-1) graph.get(from)!.push({to:stops[i+1],route,terminus:stops[stops.length-1]});
  });
}
export const stationLines = (id:string) => [...new Set((graph.get(id) ?? []).map(a => data.lines[a.route].name))];
type State = { id:string; route:number; cost:number; chain:Arc[] };

// Search product states (station, service pattern). A branch switch is a
// connection even if the colour of the line stays the same. Changing services
// at a works station can be avoided; passing through never implies lift use.
export function planRail(input:RailInput, avoidTransfer=input.avoidTransfer):Trip | null {
  const { from, to, prefer } = input;
  if (!graph.has(from) || !graph.has(to)) return null;
  const frontier:State[] = [{id:from,route:-1,cost:0,chain:[]}];
  const settled = new Set<string>();
  while (frontier.length) {
    frontier.sort((a,b) => b.cost-a.cost);
    const cur = frontier.pop()!;
    const key = cur.id + '.' + cur.route;
    if (settled.has(key)) continue;
    settled.add(key);
    if (cur.id === to) {
      const segments:Segment[] = [];
      let lastRoute=-1, id=from;
      for (const hop of cur.chain) {
        if (hop.route !== lastRoute) {
          segments.push({line:data.lines[hop.route].name, direction:hop.terminus, stops:[id]});
          lastRoute=hop.route;
        }
        segments[segments.length-1].stops.push(hop.to);
        id=hop.to;
      }
      const visits = [from, ...segments.map(s => s.stops[s.stops.length-1])];
      return {segments,count:cur.chain.length,visits,transfers:Math.max(0,segments.length-1),
        notices:works.filter(w => visits.includes(w.station))};
    }
    for (const hop of graph.get(cur.id)!) {
      const change = cur.route !== -1 && hop.route !== cur.route;
      if (change && cur.id === avoidTransfer) continue;
      if (settled.has(hop.to+'.'+hop.route)) continue;
      const cost = cur.cost + (prefer==='transfers' ? 1 : 1000) + (change ? (prefer==='transfers' ? 1000 : 1) : 0);
      frontier.push({id:hop.to,route:hop.route,cost,chain:[...cur.chain,hop]});
    }
  }
  return null;
}

export function transferNames(t:Trip) {
  return t.visits.slice(1,-1).map(nameOf).join('、')||'无需换乘';
}
export function passNote(trip:Trip,id:string){
  const passes=trip.segments.flatMap(s=>s.stops.slice(1)).filter(s=>s===id).length;
  return passes?'列车仍经过'+nameOf(id)+(passes>1?' '+passes+' 次，可能需要折返，请核实乘车安排':'，无需在此换乘')+'。':
    '本次站序不经过'+nameOf(id)+'。';
}
// Compare the two paths under the same preference. This is a passenger's
// constraint, never a claim that the entire station is shut.
export function transferOptions(input:RailInput){
  const base={...input,avoidTransfer:undefined};
  const original=planRail(base)!;
  return original.visits.slice(1,-1).map(id=>{
    const rail={...base,avoidTransfer:id};
    const trip=planRail(rail);
    const delta=(n:number,unit:string)=>n===0?unit+'不变':(n>0?'增加':'减少')+Math.abs(n)+(unit==='站数'?' 站':' 次换乘');
    const change=trip?delta(trip.count-original.count,'站数')+'，'+delta(trip.transfers-original.transfers,'换乘次数')+'。'+passNote(trip,id):
      '现有站序未找到其他换乘方案。请先联系站员确认无障碍换乘或其他交通安排。';
    return {id,rail,trip,original,change};
  });
}
export function requestCard(input: RailInput, trip:Trip) {
  const needs = {wheelchair:'我使用轮椅，请帮我确认无台阶的进出站路线、电梯运行情况和上车折板。',vision:'我需要视力辅助，请引导我前往站台并提示换乘位置。',hearing:'我需要听力辅助，请用文字或手势告诉我乘车方向和换乘安排。'};
  return ['您好！'+needs[input.profile],input.from === input.to ? '我正在查询'+nameOf(input.from)+'站。' :
    '我想从'+nameOf(input.from)+'站到'+nameOf(input.to)+'站。',
    input.avoidTransfer?'我不方便在'+nameOf(input.avoidTransfer)+'换乘。'+passNote(trip,input.avoidTransfer):'',
    trip.transfers ? '预检建议在'+transferNames(trip)+'换乘，请帮我核实。' : '',
    ...trip.notices.map(w=>nameOf(w.station)+'站的'+w.scope+'有工程公告，请问现在可用吗？如不可用，请帮我安排替代方式。'),
    '谢谢！'].filter(Boolean).join('\n');
}
