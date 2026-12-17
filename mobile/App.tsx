import {useState} from 'react';
import {FlatList, Text, TextInput, View} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {ResourceDetails} from './src/components/ResourceDetails';
import {ResourceCard} from './src/components/ResourceCard';
import {resources} from './src/data/resources';
import {search} from './src/lib/search';
import {Action,s} from './src/ui';

export default function App() {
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
