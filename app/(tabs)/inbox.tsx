import React, { useState, useCallback } from 'react'
import { View, Text, FlatList, Pressable, ScrollView, RefreshControl, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { colors, fonts } from '../../lib/theme'
import { useApi } from '../../lib/useApi'
import { fetchNotifications, markNotificationRead } from '../../lib/api'

const FILTERS=['All','Sessions','Quiz','Material','Recordings']
const FMAP: Record<string,string>={Sessions:'session',Quiz:'quiz',Material:'material',Recordings:'recording'}
const TONE: Record<string,{bg:string;fg:string;icon:string}>={
  recording:{bg:colors.primarySoft,fg:colors.primary,icon:'video'},
  material:{bg:colors.yellowSoft,fg:'#8B6708',icon:'file-text'},
  quiz:{bg:colors.purpleSoft,fg:'#5C2BB0',icon:'layers'},
  session:{bg:colors.accentSoft,fg:'#9B3A1E',icon:'radio'},
}
function rTime(str:string){
  if(!str) return ''
  const d=Date.now()-new Date(str).getTime(), m=Math.round(d/60000)
  if(m<1) return 'just now'; if(m<60) return `${m}m ago`
  const h=Math.round(m/60); if(h<24) return `${h}h ago`
  return new Date(str).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})
}
function NotifItem({item,onRead}:{item:any;onRead:(id:string)=>void}){
  const t=TONE[item.type]??TONE.session
  return (
    <Pressable onPress={()=>item.unread&&onRead(item.id)} style={[s.row,item.unread&&s.rowU]}>
      <View style={[s.icon,{backgroundColor:t.bg}]}><Feather name={t.icon as any} size={17} color={t.fg}/></View>
      <View style={{flex:1,minWidth:0}}>
        <View style={s.tRow}>
          <Text style={s.tTitle} numberOfLines={2}>{item.title??item.message}</Text>
          {item.unread&&<View style={s.uDot}/>}
        </View>
        <Text style={s.tMeta} numberOfLines={1}>{[item.subject,rTime(item.created_at??item.when)].filter(Boolean).join(' · ')}</Text>
      </View>
    </Pressable>
  )
}
export default function InboxTab(){
  const insets=useSafeAreaInsets()
  const [filter,setFilter]=useState('All')
  const [refreshing,setRefresh]=useState(false)
  const {data:raw,loading,refresh}=useApi(()=>fetchNotifications(),[])
  const notifications=raw??[]
  const shown=filter==='All'?notifications:notifications.filter((n:any)=>n.type===FMAP[filter])
  const unread=notifications.filter((n:any)=>n.unread).length
  const handleRead=useCallback(async(id:string)=>{
    try{await markNotificationRead(id);refresh()}catch(e:any){console.warn(e?.message)}
  },[refresh])
  return (
    <View style={{flex:1,backgroundColor:colors.bg}}>
      <FlatList data={shown} keyExtractor={n=>String(n.id)} showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingTop:insets.top+10,paddingBottom:40}}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={()=>{setRefresh(true);refresh().finally(()=>setRefresh(false))}} tintColor={colors.primary}/>}
        ListHeaderComponent={
          <View style={{marginBottom:6}}>
            <View style={{paddingHorizontal:18}}>
              <Text style={s.title}>Inbox</Text>
              <Text style={s.subtitle}>{unread>0?`${unread} unread`:'All caught up'}</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}
              contentContainerStyle={{gap:6,paddingHorizontal:18,paddingVertical:14}}>
              {FILTERS.map(f=>(
                <Pressable key={f} onPress={()=>setFilter(f)} style={[s.chip,filter===f&&s.chipA]}>
                  <Text style={[s.chipT,filter===f&&s.chipTA]}>{f}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        }
        ItemSeparatorComponent={()=><View style={{height:8}}/>}
        renderItem={({item})=><View style={{paddingHorizontal:18}}><NotifItem item={item} onRead={handleRead}/></View>}
        ListEmptyComponent={!loading?<View style={s.empty}><Feather name="inbox" size={28} color={colors.inkMuted}/><Text style={s.emptyT}>{filter==='All'?'No notifications yet':`No ${filter.toLowerCase()}`}</Text></View>:null}
      />
    </View>
  )
}
const s=StyleSheet.create({
  title:{fontFamily:fonts.display,fontSize:26,color:colors.ink,letterSpacing:-0.6},
  subtitle:{fontFamily:fonts.bodySemibold,fontSize:12.5,color:colors.inkSoft,marginTop:2},
  chip:{paddingHorizontal:12,paddingVertical:7,borderRadius:99,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.line},
  chipA:{backgroundColor:colors.ink,borderColor:colors.ink},
  chipT:{fontFamily:fonts.bodyBold,fontSize:12,color:colors.inkSoft},
  chipTA:{color:'#fff'},
  row:{flexDirection:'row',gap:12,alignItems:'flex-start',backgroundColor:colors.surface,borderRadius:16,borderWidth:1,borderColor:colors.line,padding:13},
  rowU:{backgroundColor:'#FEFCF9'},
  icon:{width:40,height:40,borderRadius:12,alignItems:'center',justifyContent:'center',flexShrink:0},
  tRow:{flexDirection:'row',alignItems:'flex-start',gap:6},
  tTitle:{fontFamily:fonts.bodyBold,fontSize:13.5,color:colors.ink,letterSpacing:-0.2,lineHeight:17,flex:1},
  uDot:{width:8,height:8,borderRadius:99,backgroundColor:colors.accent,marginTop:4,flexShrink:0},
  tMeta:{fontFamily:fonts.bodySemibold,fontSize:11.5,color:colors.inkMuted,marginTop:4},
  empty:{alignItems:'center',paddingVertical:56,gap:10},
  emptyT:{fontFamily:fonts.bodySemibold,fontSize:14,color:colors.inkMuted},
})
