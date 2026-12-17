import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {ResourceCard} from './src/components/ResourceCard';
import {Text} from 'react-native';
import {s} from './src/ui';
import type {Resource} from './src/types';

const resource: Resource = {id: 2, title: 'Маски шарів у GIMP для плавного поєднання двох фотографій без видалення тла', minutes: 20};
export default function App() {
  return <SafeAreaProvider><SafeAreaView style={s.screen}><Text style={s.heading}>Майстерня графіки</Text><ResourceCard resource={resource}/></SafeAreaView></SafeAreaProvider>;
}
