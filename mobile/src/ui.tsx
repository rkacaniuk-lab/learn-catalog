import {Text, Pressable, StyleSheet} from 'react-native';
export const s = StyleSheet.create({
  screen:{flex:1, backgroundColor:'#eef4f7',padding:16},
  box:{width:'100%',maxWidth:720,alignSelf:'center',flex:1},
  heading:{fontSize:26,fontWeight:'800',color:'#173454',marginVertical:12},
  row:{flexDirection:'row',gap:12,alignItems:'flex-start'},
  icon:{width:64,height:64,borderRadius:16},
  card:{backgroundColor:'white',borderRadius:18,padding:16,marginBottom:12},
  title:{fontSize:19,fontWeight:'700',color:'#15304d',marginBottom:6},
  body:{fontSize:16,lineHeight:23,color:'#284460',marginVertical:4},
  field:{fontSize:16,backgroundColor:'white',color:'#102843',borderColor:'#7894a6',borderWidth:1,borderRadius:10,padding:12,marginVertical:6,minHeight:48},
  button:{backgroundColor:'#006b64',padding:12,minHeight:48,marginTop:8,borderRadius:12,justifyContent:'center'},
  label:{color:'white',fontWeight:'700',textAlign:'center',fontSize:16}
});
export function Action({label,run,disabled=false}:{label:string;run:()=>void;disabled?:boolean}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled}
    onPress={run} style={({pressed})=>[s.button,{opacity:disabled?0.5:pressed?0.75:1}]}>
    <Text style={s.label}>{label}</Text>
  </Pressable>;
}
