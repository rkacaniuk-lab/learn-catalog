import {useState} from 'react';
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
  const [favorites,setFavorites]=useState<Record<number,true>>({});
  function toggle(id:number) {
    setFavorites(old=>{
      const next={...old};
      if(next[id]) delete next[id]; else next[id]=true;
      return next;
    });
  }
  const [notes,setNotes]=useState<Record<number,string>>({});
  const [selected,setSelected]=useState<number|null>(null);
  const item=resources.find(row=>row.id===selected);
  const rows=search(resources,query);
  return <SafeAreaProvider><SafeAreaView style={s.screen}><View style={s.box}>
    {selected!==null ? (item ? <ResourceDetails key={item.id} resource={item}
      savedNote={notes[item.id]||''} onBack={()=>setSelected(null)}
      onSave={value=>setNotes(old=>({...old,[item.id]:value}))}/>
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
    <Text style={s.body}>Знайдено: {rows.length}</Text>
    <FlatList data={rows} keyExtractor={item=>String(item.id)}
      ListEmptyComponent={<Text style={s.body}>Збігів немає. Змініть запит.</Text>}
      renderItem={({item})=><ResourceCard resource={item} isFavorite={!!favorites[item.id]}
        open={()=>setSelected(item.id)} handleToggle={()=>toggle(item.id)}/>}/>
    </>}
  </View></SafeAreaView></SafeAreaProvider>;
}
