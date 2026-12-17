import {positive} from './catalog';
export type SavedData={version:1;favorites:Record<number,true>;notes:Record<number,string>};
export const key='learn-catalog:local:v3';
export const empty:SavedData={version:1,favorites:{},notes:{}};
export function dictionary(x:unknown):x is Record<string,unknown>{
  return !!x && typeof x==='object'&&!Array.isArray(x);
}
export function parseSaved(x:unknown):SavedData {
  if(!dictionary(x)||x.version!==1||!dictionary(x.notes)||!dictionary(x.favorites))
    throw Error('Формат сховища не підтримується');
  const result:SavedData={version:1,favorites:{},notes:{}};
  for(const group of ['favorites','notes'] as const){
    for(const [k,v] of Object.entries(x[group] as Record<string,unknown>)){
      const id=Number(k);
      if(!positive(id)||String(id)!==k) throw Error('Некоректний id');
      if(group==='favorites'&&v===true) result.favorites[id]=true;
      else if(group==='notes'&&typeof v==='string'&&v.trim()&&v.trim().length<=120) result.notes[id]=v.trim();
      else throw Error('Пошкоджено дані');
    }
  }
  return result;
}
