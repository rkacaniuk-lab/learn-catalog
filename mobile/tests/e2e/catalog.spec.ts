import {test,expect,type Page,type Response} from '@playwright/test';
import {endpoint} from '../../src/lib/cloud';
const code=process.env.CATALOG_ACCESS_CODE;
const button=(p:Page,name:string)=>p.getByRole('button',{name,exact:true});
const match=(r:Response,method:string)=>r.url()===endpoint&&r.request().method()===method&&r.status()===200;
async function login(p:Page,index:number){
  await button(p,'Навчальний API').click();
  await p.getByLabel('Код доступу').fill(code!);
  const response=p.waitForResponse(r=>match(r,'GET'));
  await button(p,'Оновити каталог').click();
  await response;
  await expect(p.getByText('Серверний каталог',{exact:true})).toBeVisible();
  await button(p,'Деталі').nth(index).click();
  return p.getByRole('heading').count().then(()=>p.getByText(/хв · №/).innerText());
}
async function save(p:Page,text:string){
  if(await p.getByTestId('saved-note').textContent()===text)return;
  await p.getByLabel('Примітка',{exact:true}).fill(text);
  const put=p.waitForResponse(r=>match(r,'PUT'));
  await button(p,'Зберегти примітку').click();
  await put;
  await expect(p.getByText('Синхронізовано',{exact:true})).toBeVisible();
}
for(const index of [0,1])test(index?'Пробіли не змінюють примітку B':'Відновлення примітки A',async({page,browser})=>{
  await page.goto('/');
  test.skip(!code,'Потрібен індивідуальний код');
  const identity=await login(page,index);
  const target=index?'Зберегти палітру':'Повторити композицію';
  await save(page,index?target:'Початковий ескіз');
  let writes=0;
  page.on('request',r=>{if(r.url()===endpoint&&r.method()==='PUT')writes++});
  if(index){
    await page.getByLabel('Примітка',{exact:true}).fill('   ');
    await button(page,'Зберегти примітку').click();
    await expect(page.getByText('Введіть від 1 до 120 символів')).toBeVisible();
  }else await save(page,target);
  const clean=await browser.newContext({baseURL:'http://127.0.0.1:8098'});
  try{
    const other=await clean.newPage();
    await other.goto('/');
    expect(await login(other,index)).toBe(identity);
    await expect(other.getByTestId('saved-note')).toHaveText(target);
    if(index)expect(writes).toBe(0);
  }finally{await clean.close()}
});
