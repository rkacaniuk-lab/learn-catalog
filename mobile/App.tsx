import AsyncStorage from '@react-native-async-storage/async-storage';
import {empty,key,parseSaved,type SavedData} from './src/lib/saved';
import {useEffect,useState,useRef} from 'react';
import {FlatList, Text, TextInput, View} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {ResourceDetails} from './src/components/ResourceDetails';
import {ResourceCard} from './src/components/ResourceCard';
import {completed,progressKey,readProgress,getStatus, type Progress, type Status} from './src/lib/progress';
import {state} from './src/lib/cloud';
import {loadCatalog} from './src/lib/api';
import config from './src/api-config.json';
import {resources as initialResources} from './src/data/resources';
import {search} from './src/lib/search';
import {Action,s} from './src/ui';

export default function App() {
  const [resources,setResources]=useState(initialResources);
  const [studentCode,setCode]=useState('');
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState('');
  const [hasLoaded,setHasLoaded]=useState(false);
  const [revision,setRevision]=useState<number|null>(null);
  const [panel,setPanel]=useState(false);
  async function refresh(url=config.success,timeout=8000){
    if(loading)return;
    setLoading(true);setError('');
    try{
      const next=await loadCatalog(url,studentCode,timeout);
      if(url===config.success){
        try{
          const remote=await state(studentCode);
          setRevision(remote.revision);setSaved(remote.data);
          setMessage('Серверні дані отримано');
        }catch{setRevision(null);await restore();setMessage('Серверний стан недоступний. Локальний режим.')}
      }
      setResources(next);setHasLoaded(true);setPanel(false);
    }catch(e){
      setError((e as Error).message+'. Попередній каталог збережено.');
    }finally{setLoading(false)}
  }
  const [query,setQuery]=useState('');
  const [only,setOnly]=useState(false);
  const [saved,setSaved]=useState(empty);
  const {favorites,notes}=saved;
  const [message,setMessage]=useState('');
  const [ready,setReady]=useState(false);
  const [busy,setBusy]=useState(false);
  const lock=useRef(false);
  async function restore(){
    try{
      const stored=await AsyncStorage.getItem(progressKey);
      setProgress(readProgress(stored));
      const raw=await AsyncStorage.getItem(key);
      setSaved(raw===null?empty:parseSaved(JSON.parse(raw)));
      setMessage('');setReady(true);
    }catch{setMessage('Помилка читання. Запис заблоковано.')}
  }
  useEffect(()=>{void restore()},[]);
  async function persist(next:SavedData){
    if(!ready||lock.current)return;
    lock.current=true;setBusy(true);setMessage('Запис…');
    try{
      if(revision!==null){
        const remote=await state(studentCode,{revision,data:next});
        setRevision(remote.revision);
        setSaved(remote.data);
        await AsyncStorage.setItem(key+':confirmed',JSON.stringify(remote.data));
        setMessage('Синхронізовано');
        return;
      }
      await AsyncStorage.setItem(key,JSON.stringify(next));
      setSaved(next);setMessage('Збережено на пристрої');
    }catch{setMessage('Не вдалося зберегти. Повторіть дію.')}
    finally{setBusy(false);lock.current=false}
  }
  function toggle(id:number){
    const copy={...favorites};
    if(copy[id]) delete copy[id];else copy[id]=true;
    void persist({...saved,favorites:copy});
  }
  function note(id:number,text:string){
    const copy={...notes};
    if(text) copy[id]=text;else delete copy[id];
    void persist({...saved,notes:copy});
  }
  const [progress,setProgress] = useState<Progress>({});
  async function choose(id:number, status:Status) {
    if(!ready || lock.current) return;
    lock.current=true;
    setBusy(true);
    const next={...progress,[id]:status};
    try {
      await AsyncStorage.setItem(progressKey,JSON.stringify(next));
      setProgress(next);
      setMessage('Статус збережено');
    } catch {
      setMessage('Не вдалося зберегти статус. Повторіть дію.');
    } finally {
      setBusy(false);
      lock.current=false;
    }
  }
  const [selected,setSelected]=useState<number|null>(null);
  const item=resources.find(row=>row.id===selected);
  const rows=search(resources,query).filter(r=>!only||favorites[r.id]);
  if(!ready)return <View style={s.screen}><Text>{message||'Читання…'}</Text>
    {!!message&&<Action label="Прочитати знову" run={restore}/>}</View>;
  return <SafeAreaProvider><SafeAreaView style={s.screen}><View style={s.box}>
    <Text accessibilityLiveRegion="polite">{message}</Text>
    {selected!==null ? (item ? <ResourceDetails key={item.id} resource={item}
      status={getStatus(progress,item.id)} onStatus={status=>choose(item.id,status)}
      savedNote={notes[item.id]||''} onBack={()=>setSelected(null)}
      busy={busy} onSave={value=>note(item.id,value)}/>
      : <Action label="Ресурс зараз недоступний. Назад" run={()=>setSelected(null)}/>) : <>
    <Text style={s.heading}>Майстерня графіки</Text>
    <Action label={panel?'Закрити вхід':'Навчальний API'} run={()=>setPanel(!panel)} disabled={loading||busy}/>
    {panel && <>
      <Text style={s.body}>Індивідуальний код видає викладач</Text>
      <TextInput style={s.field} secureTextEntry editable={!loading&&revision===null} accessibilityLabel="Код доступу" value={studentCode} onChangeText={setCode}/>
      <Action label="Оновити каталог" run={()=>refresh()} disabled={loading||busy||!studentCode.trim()}/>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:4}}>
        {(['empty','invalid','error','slow'] as const).map(k=><Action key={k} label={k}
          disabled={loading||busy||!studentCode.trim()} run={()=>refresh(config[k],k==='slow'?100:8000)}/>)}
      </View>
      <Action label="Вийти" disabled={loading||busy} run={()=>{setCode('');setRevision(null);setSaved(empty);setReady(false);void restore();setHasLoaded(false);setResources(initialResources);setPanel(false);setError('')}}/>
    </>}
    <Text style={s.body}>{loading?'Завантаження…':error||(hasLoaded?(resources.length?'Серверний каталог':'Каталог порожній'):'Локальний каталог')}</Text>
    <TextInput style={s.field} accessibilityLabel="Пошук" placeholder="Знайти вправу" value={query} onChangeText={setQuery}/>
    {query!=='' && <Action label="Очистити" run={()=>setQuery('')}/>}
    <Action label={only?'Усі ресурси':'Обране'} run={()=>setOnly(!only)}/>
    {only&&Object.keys(favorites).some(k=>!resources.some(r=>r.id===Number(k)))&&<Text>Ресурс зараз недоступний</Text>}
    <Text testID="completed" style={[s.title,{marginTop:12}]}>Завершено: {completed(resources,progress)} з {resources.length}</Text>
    <Text style={s.body}>Знайдено: {rows.length}</Text>
    <FlatList data={rows} keyExtractor={item=>String(item.id)}
      ListEmptyComponent={<Text style={s.body}>{only&&!query?'Натисніть «Додати в обране» у каталозі.':'Збігів немає. Змініть запит.'}</Text>}
      renderItem={({item})=><ResourceCard status={getStatus(progress,item.id)} busy={busy||loading} resource={item} isFavorite={!!favorites[item.id]}
        open={()=>{if(!loading&&!busy){setMessage("");setSelected(item.id)}}} handleToggle={()=>toggle(item.id)}/>}/>
    </>}
  </View></SafeAreaView></SafeAreaProvider>;
}
