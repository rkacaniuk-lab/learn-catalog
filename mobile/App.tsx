import {useState} from 'react';
import {FlatList, Text, TextInput, View} from 'react-native';
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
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
  const rows=search(resources,query);
  return <SafeAreaProvider><SafeAreaView style={s.screen}><View style={s.box}>
    <Text style={s.heading}>Майстерня графіки</Text>
    <TextInput style={s.field} accessibilityLabel="Пошук" placeholder="Знайти вправу" value={query} onChangeText={setQuery}/>
    {query!=='' && <Action label="Очистити" run={()=>setQuery('')}/>}
    <Text style={s.body}>Знайдено: {rows.length}</Text>
    <FlatList data={rows} keyExtractor={item=>String(item.id)}
      ListEmptyComponent={<Text style={s.body}>Збігів немає. Змініть запит.</Text>}
      renderItem={({item})=><ResourceCard resource={item} isFavorite={!!favorites[item.id]}
        handleToggle={()=>toggle(item.id)}/>}/>
  </View></SafeAreaView></SafeAreaProvider>;
}
