import {useState} from 'react';
import {ScrollView,Text,TextInput} from 'react-native';
import {Action,s} from '../ui';
import type {Resource} from '../types';

type Props={busy:boolean;resource:Resource;savedNote:string;onSave:(text:string)=>void;onBack:()=>void};
export function ResourceDetails(props:Props) {
  const [draft,setDraft]=useState(props.savedNote);
  const [error,setError]=useState('');
  function save(){
    try {
      const value=draft.trim();
      if(!value || value.length>120) throw Error('Введіть від 1 до 120 символів');
      setError('');
      props.onSave(value);
    } catch(e) {setError((e as Error).message)}
  }
  return <ScrollView contentContainerStyle={{paddingBottom:32}} keyboardShouldPersistTaps="handled">
    <Action label="До списку" run={props.onBack}/>
    <Text style={s.heading}>{props.resource.title}</Text>
    <Text style={s.body}>{props.resource.minutes} хв · № {props.resource.id}</Text>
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
