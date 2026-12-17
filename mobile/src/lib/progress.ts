export const states = ['Не почато', 'У процесі', 'Завершено'] as const;
export type Status = typeof states[number];
export type Progress = Partial<Record<number, Status>>;

export function getStatus(data: Progress, id: number): Status {
  return data[id] ?? states[0];
}

export const progressKey = 'learn-catalog:local:v3:progress:02';
export function completed(items: readonly {id:number}[], data:Progress) {
  return items.filter(item=>getStatus(data,item.id)==='Завершено').length;
}
export function readProgress(raw:string|null):Progress {
  if(raw===null) return {};
  const value=JSON.parse(raw);
  if(!value || typeof value!=='object' || Array.isArray(value)) throw Error('Неправильний формат статусів');
  const result:Progress={};
  for(const k of Object.keys(value)){
    const id=Number(k);
    if(!Number.isSafeInteger(id)||id<1||String(id)!==k||!states.includes(value[k]))
      throw Error('Некоректний запис статусу');
    result[id]=value[k];
  }
  return result;
}
