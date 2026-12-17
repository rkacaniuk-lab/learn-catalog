import {Text, View} from 'react-native';
import type {Resource} from '../types';
export function ResourceCard({resource}: {resource: Resource}) {
  return <View><Text>{resource.title}</Text><Text>{resource.minutes} хв</Text></View>;
}
