import {Text, View, Image} from 'react-native';
import type {Resource} from '../types';
import {Action,s} from '../ui';

export function ResourceCard({resource}: {resource: Resource}) {
  function handlePress() { console.log('Натискання перевірено'); }
  return <View style={[s.card,s.row]}>
    <Image source={require('../../assets/palette.png')} style={s.icon} accessibilityLabel="Палітра"/>
    <View style={{flex:1}}>
      <Text style={s.title}>{resource.title}</Text>
      <Text style={s.body}>{resource.minutes} хв</Text>
      <Action label="Перевірити кнопку" run={handlePress}/>
    </View>
  </View>;
}
