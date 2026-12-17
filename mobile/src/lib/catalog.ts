import type {Resource} from '../types';
export function positive(n:unknown):n is number {
  return typeof n==='number' && Number.isSafeInteger(n) && n>0;
}
export function parseResources(value:unknown):Resource[] {
  if(!Array.isArray(value)) throw Error('Потрібен масив');
  const seen=new Set<number>();
  return value.map(item=>{
    if(!item || typeof item!=='object' || Array.isArray(item)) throw Error('Некоректний запис');
    const {id,title,minutes}=item;
    if(!positive(id)||seen.has(id)||!positive(minutes)||typeof title!=='string'||!title.trim())
      throw Error('Некоректні дані каталогу');
    seen.add(id);
    return {id,title:title.trim(),minutes};
  });
}
