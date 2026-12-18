type Point = {id:string; x:number; y:number; label:string};
type Edge = {
  id:string; from:string; to:string; distance:number; label:string;
  kind:'path'|'ramp'|'crossing'|'lift'|'stairs'; known:boolean; width:number|null;
};
declare const network: { nodes:Point[]; edges:Edge[]; destinations:{id:string;name:string}[] };
export = network;
