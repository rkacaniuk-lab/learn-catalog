import {Text, View, Image} from 'react-native';
import type {Status} from '../lib/progress';
import type {Resource} from '../types';
import {Action,s} from '../ui';

export function ResourceCard({resource,isFavorite,handleToggle,open,busy,status}: {status: Status;resource: Resource;isFavorite:boolean;handleToggle:()=>void;open:()=>void;busy:boolean}) {
  return <View style={[s.card,s.row]}>
    <Image source={require('../../assets/palette.png')} style={s.icon} accessibilityLabel="Палітра"/>
    <View style={{flex:1}}>
      <Text style={s.title}>{resource.title}</Text>
      <Text style={s.body}>{resource.minutes} хв</Text>
      <Text testID={'status-'+resource.id} style={{alignSelf:'flex-start',marginVertical:5,
        borderRadius:8,paddingHorizontal:10,paddingVertical:6,fontWeight:'700',
        color:status==='Завершено'?'#066148':status==='У процесі'?'#834209':'#37475a',
        backgroundColor:status==='Завершено'?'#dcf7e9':status==='У процесі'?'#fff0d7':'#edf1f7'}}>{status}</Text>
      <Text style={s.body}>{isFavorite?'В обраному':'Не в обраному'}</Text>
      <Action label={isFavorite?'Прибрати з обраного':'Додати в обране'} run={handleToggle} disabled={busy}/>
      <Action label="Деталі" run={open}/>
    </View>
  </View>;
}
