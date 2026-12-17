import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context';
import {ResourceCard} from './src/components/ResourceCard';
import type {Resource} from './src/types';

const resource: Resource = {id: 2, title: 'Маски шарів у GIMP', minutes: 20};
export default function App() {
  return <SafeAreaProvider><SafeAreaView><ResourceCard resource={resource}/></SafeAreaView></SafeAreaProvider>;
}
