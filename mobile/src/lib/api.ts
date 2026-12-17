import {parseResources} from './catalog';
export async function request(url:string,code:string,timeout=8000,body?:unknown) {
  if(!code.trim()) throw Error('Введіть код від викладача');
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),timeout);
  try {
    const res=await fetch(url,{signal:controller.signal,method:body?'PUT':'GET',
      headers:{'X-Student-Code':code.trim(),...(body?{'Content-Type':'application/json'}:{})},
      body:body?JSON.stringify(body):undefined});
    if(!res.ok) throw Error('HTTP '+res.status);
    return await res.json();
  } finally {clearTimeout(timer)}
}
export async function loadCatalog(url:string,studentCode:string,timeoutMs=8000){
  return parseResources(await request(url,studentCode,timeoutMs));
}
