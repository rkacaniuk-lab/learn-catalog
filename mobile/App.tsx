import AsyncStorage from '@react-native-async-storage/async-storage';
import {empty,key,parseSaved,type SavedData} from './src/lib/saved';
import {useEffect,useState,useRef} from 'react';
import {FlatList, Text, TextInput, View} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {ResourceDetails} from './src/components/ResourceDetails';
import {ResourceCard} from './src/components/ResourceCard';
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
  const [panel,setPanel]=useState(false);
  async function refresh(url=config.success,timeout=8000){
    if(loading)return;
    setLoading(true);setError('');
    try{
      const next=await loadCatalog(url,studentCode,timeout);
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
  const [selected,setSelected]=useState<number|null>(null);
  const item=resources.find(row=>row.id===selected);
  const rows=search(resources,query).filter(r=>!only||favorites[r.id]);
  if(!ready)return <View style={s.screen}><Text>{message||'Читання…'}</Text>
    {!!message&&<Action label="Прочитати знову" run={restore}/>}</View>;
  return <SafeAreaProvider><SafeAreaView style={s.screen}><View style={s.box}>
    <Text accessibilityLiveRegion="polite">{message}</Text>
    {selected!==null ? (item ? <ResourceDetails key={item.id} resource={item}
      savedNote={notes[item.id]||''} onBack={()=>setSelected(null)}
      busy={busy} onSave={value=>note(item.id,value)}/>
      : <Action label="Ресурс зараз недоступний. Назад" run={()=>setSelected(null)}/>) : <>
    <Text style={s.heading}>Майстерня графіки</Text>
    <Action label={panel?'Закрити вхід':'Навчальний API'} run={()=>setPanel(!panel)} disabled={loading}/>
    {panel && <>
      <Text style={s.body}>Індивідуальний код видає викладач</Text>
      <TextInput style={s.field} secureTextEntry editable={!loading} accessibilityLabel="Код доступу" value={studentCode} onChangeText={setCode}/>
      <Action label="Оновити каталог" run={()=>refresh()} disabled={loading||!studentCode.trim()}/>
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:4}}>
        {(['empty','invalid','error','slow'] as const).map(k=><Action key={k} label={k}
          disabled={loading||!studentCode.trim()} run={()=>refresh(config[k],k==='slow'?100:8000)}/>)}
      </View>
      <Action label="Вийти" disabled={loading} run={()=>{setCode('');setHasLoaded(false);setResources(initialResources);setPanel(false);setError('')}}/>
    </>}
    <Text style={s.body}>{loading?'Завантаження…':error||(hasLoaded?(resources.length?'Серверний каталог':'Каталог порожній'):'Локальний каталог')}</Text>
    <TextInput style={s.field} accessibilityLabel="Пошук" placeholder="Знайти вправу" value={query} onChangeText={setQuery}/>
    {query!=='' && <Action label="Очистити" run={()=>setQuery('')}/>}
    <Action label={only?'Усі ресурси':'Обране'} run={()=>setOnly(!only)}/>
    {only&&Object.keys(favorites).some(k=>!resources.some(r=>r.id===Number(k)))&&<Text>Ресурс зараз недоступний</Text>}
    <Text style={s.body}>Знайдено: {rows.length}</Text>
    <FlatList data={rows} keyExtractor={item=>String(item.id)}
      ListEmptyComponent={<Text style={s.body}>{only&&!query?'Натисніть «Додати в обране» у каталозі.':'Збігів немає. Змініть запит.'}</Text>}
      renderItem={({item})=><ResourceCard busy={busy} resource={item} isFavorite={!!favorites[item.id]}
        open={()=>setSelected(item.id)} handleToggle={()=>toggle(item.id)}/>}/>
    </>}
  </View></SafeAreaView></SafeAreaProvider>;
}
