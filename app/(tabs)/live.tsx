import React, { useCallback, useEffect, useState } from 'react'
import { View, Text, ScrollView, Pressable, RefreshControl, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { colors, fonts, shadows } from '../../lib/theme'
import { useCourse } from '../../lib/CourseContext'
import { fetchLiveSessions } from '../../lib/api'
import Pill from '../../components/Pill'
import SectionHeader from '../../components/SectionHeader'

function computeStatus(s: any) {
  const now=Date.now(), start=new Date(s.start_time).getTime(), end=new Date(s.end_time).getTime()
  if (s.status==='CANCELLED') return 'CANCELLED'
  if (s.status==='COMPLETED'||now>=end) return 'COMPLETED'
  if (s.teacher_left_at) {
    const m=(now-new Date(s.teacher_left_at).getTime())/60000
    if (m<=10) return 'RECONNECTING'; if (m<=60) return 'PAUSED'; return 'COMPLETED'
  }
  if (s.status==='PAUSED') return 'PAUSED'
  if (s.status==='LIVE') return 'LIVE'
  if (now<start) return 'SCHEDULED'
  return 'WAITING_FOR_TEACHER'
}
function canJoin(s: any) {
  const now=Date.now(), start=new Date(s.start_time).getTime(), end=new Date(s.end_time).getTime()
  if (s.status==='CANCELLED'||s.status==='COMPLETED'||now>=end) return false
  if (s.teacher_left_at&&(now-new Date(s.teacher_left_at).getTime())/60000>60) return false
  return now>=start-15*60000
}
const CFG: Record<string,{label:string;tone:string}> = {
  LIVE:{label:'Live now',tone:'accent'}, PAUSED:{label:'Paused',tone:'yellow'},
  RECONNECTING:{label:'Reconnecting',tone:'yellow'}, SCHEDULED:{label:'Scheduled',tone:'primary'},
  WAITING_FOR_TEACHER:{label:'Starting soon',tone:'green'},
  COMPLETED:{label:'Completed',tone:'soft'}, CANCELLED:{label:'Cancelled',tone:'soft'},
}
const fmt = (str:string) => new Date(str).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true})
const fmtD = (str:string) => new Date(str).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})

function SessionCard({session,onJoin}:{session:any;onJoin:(s:any)=>void}) {
  const st=computeStatus(session), ok=canJoin(session), cfg=CFG[st]??CFG.SCHEDULED, live=st==='LIVE'
  return (
    <Pressable onPress={()=>ok&&onJoin(session)} disabled={!ok}
      style={[s.card, live&&s.cardLive, !ok&&{opacity:0.65}]}>
      <View style={[s.bar,{backgroundColor:live?colors.accent:colors.primary}]}/>
      <View style={{flex:1}}>
        <View style={s.cardTop}>
          <Text style={s.cardSub} numberOfLines={1}>{session.subject_name??session.subject}</Text>
          <Pill tone={cfg.tone as any} size="sm">{cfg.label}</Pill>
        </View>
        <Text style={s.cardTitle} numberOfLines={2}>{session.title}</Text>
        <View style={s.cardMeta}>
          <Feather name="user" size={11} color={colors.inkMuted}/>
          <Text style={s.cardMetaT}>{session.teacher}</Text>
          <Text style={s.dot}>·</Text>
          <Feather name="clock" size={11} color={colors.inkMuted}/>
          <Text style={s.cardMetaT}>{fmtD(session.start_time)} · {fmt(session.start_time)}–{fmt(session.end_time)}</Text>
        </View>
      </View>
      {ok&&<View style={[s.arrow,live&&{backgroundColor:colors.accent}]}><Feather name="play" size={14} color="#fff"/></View>}
    </Pressable>
  )
}

export default function LiveTab() {
  const router=useRouter(), insets=useSafeAreaInsets(), {activeCourse}=useCourse()
  const [sessions,setSessions]=useState<any[]>([])
  const [loading,setLoading]=useState(true)
  const [refreshing,setRefresh]=useState(false)
  const [filter,setFilter]=useState('upcoming')
  const [,setTick]=useState(0)
  const load=useCallback(async(silent=false)=>{
    if (!activeCourse){setLoading(false);return}
    if (!silent) setLoading(true)
    try{const d=await fetchLiveSessions(activeCourse.id);setSessions(d)}
    catch(e:any){console.warn('LiveTab:',e?.message)}
    finally{setLoading(false);setRefresh(false)}
  },[activeCourse])
  useEffect(()=>{load()},[load])
  useEffect(()=>{const id=setInterval(()=>setTick(t=>t+1),60000);return()=>clearInterval(id)},[])
  useEffect(()=>{const id=setInterval(()=>load(true),30000);return()=>clearInterval(id)},[load])
  const shown=sessions.filter(s=>{const st=computeStatus(s);return filter==='upcoming'?st!=='COMPLETED'&&st!=='CANCELLED':true})
  const liveNow=shown.filter(s=>computeStatus(s)==='LIVE')
  const rest=shown.filter(s=>computeStatus(s)!=='LIVE')
  return (
    <ScrollView style={{flex:1,backgroundColor:colors.bg}}
      contentContainerStyle={{paddingTop:insets.top+10,paddingBottom:40,paddingHorizontal:18}}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={()=>{setRefresh(true);load(true)}} tintColor={colors.primary}/>}>
      <Text style={s.title}>Live Sessions</Text>
      <Text style={s.subtitle}>{shown.length} sessions</Text>
      <View style={s.tog}>
        {['upcoming','all'].map(f=>(
          <Pressable key={f} onPress={()=>setFilter(f)} style={[s.togBtn,filter===f&&s.togBtnA]}>
            <Text style={[s.togT,filter===f&&s.togTA]}>{f==='upcoming'?'Upcoming':'All'}</Text>
          </Pressable>
        ))}
      </View>
      {liveNow.length>0&&(<>
        <SectionHeader title="On now" style={{marginBottom:10,marginTop:4}}
          action={<Pill tone="accent" size="sm" icon={<View style={s.liveDot}/>}>LIVE</Pill>}/>
        {liveNow.map(sess=><SessionCard key={sess.id} session={sess} onJoin={s=>router.push(`/live/${s.id}`)}/>)}
        {rest.length>0&&<View style={s.div}/>}
      </>)}
      {rest.length>0&&(<>
        {liveNow.length>0&&<SectionHeader title="Up next" style={{marginBottom:10}}/>}
        {rest.map(sess=><SessionCard key={sess.id} session={sess} onJoin={s=>router.push(`/live/${s.id}`)}/>)}
      </>)}
      {!loading&&shown.length===0&&(
        <View style={s.empty}>
          <Feather name="calendar" size={28} color={colors.inkMuted}/>
          <Text style={s.emptyT}>No sessions scheduled</Text>
          <Text style={s.emptyH}>Pull down to refresh</Text>
        </View>
      )}
    </ScrollView>
  )
}
const s=StyleSheet.create({
  title:{fontFamily:fonts.display,fontSize:26,color:colors.ink,letterSpacing:-0.6},
  subtitle:{fontFamily:fonts.bodySemibold,fontSize:12.5,color:colors.inkSoft,marginTop:2,marginBottom:16},
  tog:{flexDirection:'row',gap:4,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.line,borderRadius:12,padding:3,marginBottom:20},
  togBtn:{flex:1,paddingVertical:7,borderRadius:9,alignItems:'center'},
  togBtnA:{backgroundColor:colors.ink},
  togT:{fontFamily:fonts.bodyBold,fontSize:12,color:colors.inkMuted},
  togTA:{color:'#fff'},
  card:{flexDirection:'row',alignItems:'center',gap:14,backgroundColor:colors.surface,borderRadius:18,borderWidth:1,borderColor:colors.line,padding:14,marginBottom:10,...shadows.card},
  cardLive:{borderColor:colors.accentSoft,backgroundColor:'#FFFBF9'},
  bar:{width:4,height:48,borderRadius:999,flexShrink:0},
  cardTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:5},
  cardSub:{fontFamily:fonts.bodyHeavy,fontSize:11,color:colors.primary,textTransform:'uppercase',letterSpacing:0.4,flex:1,marginRight:8},
  cardTitle:{fontFamily:fonts.bodyBold,fontSize:14,color:colors.ink,letterSpacing:-0.2,lineHeight:18,marginBottom:8},
  cardMeta:{flexDirection:'row',alignItems:'center',gap:4,flexWrap:'wrap'},
  cardMetaT:{fontFamily:fonts.bodySemibold,fontSize:11,color:colors.inkMuted},
  dot:{color:colors.inkMuted,fontSize:11},
  arrow:{width:36,height:36,borderRadius:12,backgroundColor:colors.primary,alignItems:'center',justifyContent:'center',flexShrink:0},
  liveDot:{width:6,height:6,borderRadius:99,backgroundColor:'#E03E1F'},
  div:{height:1,backgroundColor:colors.line,marginVertical:16},
  empty:{alignItems:'center',paddingVertical:56,gap:10},
  emptyT:{fontFamily:fonts.bodySemibold,fontSize:14,color:colors.inkMuted},
  emptyH:{fontFamily:fonts.bodySemibold,fontSize:12,color:colors.inkMuted,opacity:0.6},
})
