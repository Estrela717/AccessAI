import {defaultWalk,validateState,type State} from '../core';

export const defaults:State={view:'rail',rail:{from:'CEN',to:'YAT',profile:'wheelchair',prefer:'transfers'},walk:defaultWalk};
export type Settings={large:boolean;contrast:boolean;still:boolean};
export const emptySettings:Settings={large:false,contrast:false,still:false};
export function readSettings(){
  try {
    const s=JSON.parse(localStorage.getItem('aa:display:5')||'{}');
    return {large:s.large===true,contrast:s.contrast===true,still:s.still===true};
  } catch{return emptySettings}
}
export function getSaved():State[]{
  try {
    const data=JSON.parse(localStorage.getItem('aa:saved:5')||'[]');
    if(!Array.isArray(data))return [];
    return data.filter(validateState).slice(0,24);
  }catch{return []}
}
export function persist(key:'saved'|'display',data:unknown){
  try{localStorage.setItem('aa:'+key+':5',JSON.stringify(data));return true}catch{return false}
}
export const onlyCurrent=(s:State):State=>s.view==='rail'?{...defaults,rail:s.rail}:{...defaults,view:'walk',walk:s.walk};
export function keyOf(s:State){
  if(s.view==='rail'){
    const {from,to,profile,prefer,avoidTransfer}=s.rail;
    return ['rail',from,to,profile,prefer,avoidTransfer].join('-');
  }
  const {origin,destination,width,closed,avoidRamp}=s.walk;
  return ['walk',origin,destination,width,avoidRamp,...[...closed].sort()].join('-');
}
export function summary(s:State) {
  if(s.view==='rail'){
    const {from,to,profile,prefer,avoidTransfer}=s.rail;
    const p=new URLSearchParams({mode:'rail',from,to,profile,prefer});
    if(avoidTransfer)p.set('noTransfer',avoidTransfer);
    return '#'+p.toString();
  }
  const {origin,destination,width,closed,avoidRamp}=s.walk;
  return '#'+new URLSearchParams({mode:'walk',origin,destination,width:String(width),closed:closed.join(','),avoid:avoidRamp?'1':'0'}).toString();
}
export function parse(hash:string):State|null{
  if(!hash || hash.length>700)return null;
  const p=new URLSearchParams(hash.slice(1));
  const val=(k:string)=>p.get(k)??'';
  const read=val('mode');
  const state:State=read==='rail'?{...defaults,rail:{from:val('from'),to:val('to'),profile:val('profile') as State['rail']['profile'],prefer:val('prefer') as State['rail']['prefer']}}:
    {...defaults,view:'walk',walk:{origin:val('origin'),destination:val('destination'),width:Number(val('width')),closed:val('closed')?val('closed').split(','):[],avoidRamp:val('avoid')==='1'}};
  if(read==='rail'&&p.has('noTransfer'))state.rail.avoidTransfer=val('noTransfer');
  return validateState(state)&&summary(state)===hash?state:null;
}
