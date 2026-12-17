import {states,type Status} from '../lib/progress';
import {validateNote} from '../lib/note';
import {useState} from 'react';
import {Pressable,View,ScrollView,Text,TextInput} from 'react-native';
import {Action,s} from '../ui';
import type {Resource} from '../types';

type Props={status:Status;onStatus:(value:Status)=>void;busy:boolean;resource:Resource;savedNote:string;onSave:(text:string)=>void;onBack:()=>void};
export function ResourceDetails(props:Props) {
  const [draft,setDraft]=useState(props.savedNote);
  const [error,setError]=useState('');
  function save(){
    try {
      const value=validateNote(draft);
      setError('');
      props.onSave(value);
    } catch(e) {setError((e as Error).message)}
  }
  return <ScrollView contentContainerStyle={{paddingBottom:32}} keyboardShouldPersistTaps="handled">
    <Action label="До списку" run={props.onBack}/>
    <Text style={s.heading}>{props.resource.title}</Text>
    <Text style={s.body}>{props.resource.minutes} хв · № {props.resource.id}</Text>
    <Text style={s.title}>Статус опрацювання</Text>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:6,marginBottom:18}}>
      {states.map(value=>{
        const active=value===props.status;
        return <Pressable key={value} accessibilityRole="button" accessibilityLabel={value}
          accessibilityState={{selected:active}} disabled={props.busy}
          onPress={()=>props.onStatus(value)}
          style={{padding:10,minHeight:46,justifyContent:'center',borderRadius:10,
            backgroundColor:active?'#006b64':'white'}}>
          <Text style={{fontWeight:'700',color:active?'white':'#173454'}}>{active?'✓ ':''}{value}</Text>
        </Pressable>;
      })}
    </View>
    <Text style={s.title}>Збережена примітка</Text>
    <Text style={s.body} testID="saved-note">{props.savedNote||'Поки немає'}</Text>
    <TextInput multiline style={s.field} value={draft} accessibilityLabel="Примітка"
      placeholder="Що варто повторити?" onChangeText={v=>{setDraft(v);setError('')}}/>
    <Text style={s.body}>{draft.trim().length} / 120</Text>
    <Text accessibilityLiveRegion="polite">{error}</Text>
    <Action label="Зберегти примітку" run={save} disabled={props.busy}/>
    {!!props.savedNote&&<Action label="Видалити примітку" disabled={props.busy}
      run={()=>{props.onSave('');setDraft('')}}/>}
  </ScrollView>;
}
