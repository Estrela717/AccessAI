import network from '../../dist/route-network.js';

export const {nodes, edges, destinations} = network;
export type Point = typeof nodes[number];
export type Edge = typeof edges[number];
export type WalkInput = { origin:string; destination:string; width:number; closed:string[]; avoidRamp:boolean };
export const defaultWalk:WalkInput = {origin:'west',destination:'mall',width:100,closed:[],avoidRamp:false};
export const point = (id:string) => nodes.find(n=>n.id===id);
export const edge = (id:string) => edges.find(e=>e.id===id);
export const walkName = (id:string) => destinations.find(d=>d.id===id)?.name || point(id)?.label || '';
export const walkNotice = '虚构云桥街区演练，宽度和距离均为示例，不用于实地导航。';
export function validWalk(input: WalkInput) {
  return !!input && !!point(input.origin) && !!point(input.destination) &&
    Number.isInteger(input.width) && input.width>=60 && input.width<=200 &&
    typeof input.avoidRamp === 'boolean' && Array.isArray(input.closed) &&
    new Set(input.closed).size === input.closed.length && input.closed.length<=edges.length &&
    input.closed.every(id=>edge(id)?.known && edge(id)?.kind!=='stairs');
}
export function limit(e:Edge, input:WalkInput) {
  if (!e.known || e.width===null) return '通行条件待核实';
  if (e.kind==='stairs') return '含台阶';
  if (input.closed.includes(e.id)) return e.kind==='lift' ? '模拟停运' : '模拟封闭';
  if (input.avoidRamp && e.kind==='ramp') return '已选择避开坡道';
  if (e.width<input.width) return '净宽仅 '+e.width+' 厘米';
  return '';
}
export type WalkTrip = { possible:boolean; distance:number|null; steps:Edge[]; minWidth:number|null;
  blocked:{edge:Edge;reason:string}[]; frontier:string[] };
export function planWalk(input:WalkInput):WalkTrip {
  if (!validWalk(input)) throw new RangeError('无效的演练条件');
  const passable: Edge[] = [];
  const blocked:WalkTrip['blocked'] = [];
  for (const e of edges) {
    const reason=limit(e,input);
    if (reason) blocked.push({edge:e,reason});
    else passable.push(e,{...e,from:e.to,to:e.from});
  }
  const seen = new Set<string>();
  const prev = new Map<string,Edge>();
  const distance = new Map([[input.origin,0]]);
  for (;;) {
    let current:string|undefined;
    let best=Infinity;
    for (const [id,d] of distance) if (!seen.has(id) && d<best) { best=d; current=id; }
    if (!current) break;
    seen.add(current);
    for (const e of passable) {
      if (e.from!==current || seen.has(e.to)) continue;
      const next=best+e.distance;
      if (next<(distance.get(e.to)??Infinity)) {
        distance.set(e.to,next);
        prev.set(e.to,e);
      }
    }
  }
  const possible = seen.has(input.destination);
  const steps:Edge[]=[];
  if (possible) {
    let cursor=input.destination;
    while (cursor!==input.origin) {
      const e=prev.get(cursor)!;
      steps.unshift(e);
      cursor=e.from;
    }
  }
  return {possible, distance:distance.get(input.destination)??null, steps, blocked,
    minWidth:steps.length ? Math.min(...steps.map(e=>e.width!)) : null,
    frontier:blocked.filter(({edge:e})=>seen.has(e.from)!==seen.has(e.to)).map(({edge:e})=>e.id)};
}
// Test each link independently while retaining every other user constraint.
export function alternatives(input:WalkInput, trip=planWalk(input)) {
  return trip.steps.map(e=>{
    const changed={...input,closed:[...input.closed,e.id]};
    const other=planWalk(changed);
    return {edge:e,changed,trip:other,delta:other.possible ? other.distance!-trip.distance! : null};
  });
}
export function instruction(e:Edge) {
  const dir=e.kind==='lift' ? '使用' : e.kind==='crossing' ? '经' : '沿';
  return dir+e.label+'，约 '+e.distance+' 米，到达'+point(e.to)?.label+'。';
}
