import config from '../api-config.json';
import {request} from './api';
import {parseSaved,type SavedData} from './saved';
export const endpoint=config.success.replace(/success$/, 'me/state');
export async function state(code:string,update?:{revision:number;data:SavedData}){
  const raw=await request(endpoint,code,8000,update);
  if(!Number.isSafeInteger(raw.revision)||raw.revision<0) throw Error('Немає номера версії');
  return {revision:raw.revision,data:parseSaved(raw.data??(update?.data??raw))};
}
