import {useState} from 'react';
import {Text, View, Image} from 'react-native';
import type {Resource} from '../types';
import {Action,s} from '../ui';

export function ResourceCard({resource}: {resource: Resource}) {
  const [isFavorite,setFavorite] = useState<boolean>(false);
  function handleToggle() { setFavorite(previous => !previous); }
  return <View style={[s.card,s.row]}>
    <Image source={require('../../assets/palette.png')} style={s.icon} accessibilityLabel="Палітра"/>
    <View style={{flex:1}}>
      <Text style={s.title}>{resource.title}</Text>
      <Text style={s.body}>{resource.minutes} хв</Text>
      <Text style={s.body}>{isFavorite?'В обраному':'Не в обраному'}</Text>
      <Action label={isFavorite?'Прибрати з обраного':'Додати в обране'} run={handleToggle}/>
    </View>
  </View>;
}
