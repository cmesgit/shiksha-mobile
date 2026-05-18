import React, { useMemo } from 'react'
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import { Feather } from '@expo/vector-icons'
import { colors, fonts, shadows } from '../../lib/theme'
import { useApi } from '../../lib/useApi'
import { useCourse } from '../../lib/CourseContext'
import { useAuth } from '../../lib/AuthContext'
import { fetchDashboard } from '../../lib/api'
import Card from '../../components/Card'
import Pill from '../../components/Pill'
import SectionHeader from '../../components/SectionHeader'
import CourseSelector from '../../components/CourseSelector'
import StatusBadge from '../../components/StatusBadge'

const EVENT_COLORS: Record<string,string> = {
  assignment: colors.eventAssignment,
  quiz: colors.eventQuiz,
  'live-session': colors.eventLiveSession,
  'private-session': colors.eventPrivateSession,
}

function todayLabel() {
  return new Date().toLocaleDateString('en-IN', { weekday:'long', day:'numeric', month:'long' })
}
function timeLabel(str: string) {
  return new Date(str).toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit', hour12:true })
}
function startsInLabel(str: string) {
  const diff = new Date(str).getTime() - Date.now()
  if (diff < 0) return 'in progress'
  const m = Math.round(diff/60000)
  return m < 60 ? `in ${m}m` : `in ${Math.floor(m/60)}h`
}
function getWeek() {
  const t = new Date(), dow = t.getDay(), off = dow===0?-6:1-dow
  return Array.from({length:7},(_,i)=>{ const d=new Date(t); d.setDate(t.getDate()+off+i); return d })
}
function dKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

export default function HomeTab() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { activeCourse } = useCourse()
  const { user } = useAuth()
  const { data, loading } = useApi(() => fetchDashboard(activeCourse?.id), [activeCourse?.id])

  const allSessions = data?.sessions ?? data?.all_sessions ?? []
  const assignments = data?.assignments ?? []
  const quizzes     = data?.quizzes ?? []
  const privateSess = data?.private_sessions ?? []
  const live        = allSessions.find((s:any) => s.live)
  const upNext      = allSessions.filter((s:any) => !s.live).slice(0,4)
  const pending     = assignments.filter((a:any) => a.status==='pending').slice(0,3)

  const calEvents = useMemo(() => {
    const map: Record<string,string[]> = {}
    const add = (ds:string, t:string) => {
      const k = ds?.slice(0,10); if (!k) return
      if (!map[k]) map[k]=[]
      if (!map[k].includes(t)) map[k].push(t)
    }
    assignments.forEach((a:any) => add(a.due,'assignment'))
    quizzes.forEach((q:any) => add(q.due,'quiz'))
    privateSess.forEach((p:any) => add(p.date,'private-session'))
    allSessions.forEach((s:any) => add(s.dateTime,'live-session'))
    return map
  }, [assignments,quizzes,privateSess,allSessions])

  const week = getWeek()
  const todayKey = dKey(new Date())

  if (loading || !activeCourse) return <View style={{flex:1,backgroundColor:colors.bg}}/>

  return (
    <ScrollView style={{flex:1,backgroundColor:colors.bg}}
      contentContainerStyle={{paddingTop:insets.top+10,paddingBottom:40,paddingHorizontal:18}}
      showsVerticalScrollIndicator={false}>

      <View style={s.hRow}>
        <View>
          <Text style={s.date}>{todayLabel()}</Text>
          <Text style={s.greeting}>Hi, {user?.profile?.first_name ?? 'there'}.</Text>
        </View>
        <Pressable onPress={() => router.push('/(tabs)/inbox')} style={s.bell}>
          <Feather name="bell" size={18} color={colors.ink}/>
          {(data?.unread_count??0)>0 && <View style={s.bellDot}/>}
        </Pressable>
      </View>

      <View style={{marginBottom:20}}><CourseSelector/></View>

      {live && (
        <>
          <SectionHeader title="On now" style={{marginBottom:10}}
            action={<Pill tone="accent" size="sm" icon={<View style={s.liveDot}/>}>LIVE</Pill>}/>
          <Card padding={0} style={{marginBottom:20,overflow:'hidden',...shadows.raised}}>
            <LinearGradient colors={[colors.primary,colors.primaryInk]}
              start={{x:0,y:0}} end={{x:1,y:1}} style={s.heroGrad}>
              <View style={s.heroCircle}/>
              <Text style={s.heroKicker}>{live.subject} · with {live.teacher}</Text>
              <Text style={s.heroTitle} numberOfLines={2}>{live.topic}</Text>
              <View style={s.heroFoot}>
                <Pressable style={s.joinBtn} onPress={() => router.push(`/live/${live.id}`)}>
                  <Feather name="play" size={14} color={colors.primary}/>
                  <Text style={s.joinText}>Join now</Text>
                </Pressable>
                <View style={{alignItems:'flex-end'}}>
                  <Text style={s.heroML}>Started</Text>
                  <Text style={s.heroMV}>{timeLabel(live.dateTime)}</Text>
                </View>
              </View>
            </LinearGradient>
          </Card>
        </>
      )}

      {upNext.length>0 && (
        <>
          <SectionHeader title="Up next today" style={{marginBottom:10}}/>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={{gap:10,paddingBottom:4}}
            style={{marginHorizontal:-18,paddingHorizontal:18,marginBottom:20}}>
            {upNext.map((sess:any) => (
              <Card key={sess.id} padding={14} style={{width:190}} onPress={() => router.push('/(tabs)/live')}>
                <View style={s.unSubRow}>
                  <View style={[s.unDot,{backgroundColor:sess.color??colors.primary}]}/>
                  <Text style={[s.unSub,{color:sess.color??colors.primary}]} numberOfLines={1}>{sess.subject}</Text>
                </View>
                <Text style={s.unTopic} numberOfLines={2}>{sess.topic}</Text>
                <View style={s.unFoot}>
                  <Text style={s.unTime}>{timeLabel(sess.dateTime)}</Text>
                  <Text style={s.unEta}>{startsInLabel(sess.dateTime)}</Text>
                </View>
              </Card>
            ))}
          </ScrollView>
        </>
      )}

      <SectionHeader title="Assignments" style={{marginBottom:10}}
        action={<Pill tone="soft" size="sm">{pending.length} due</Pill>}/>
      <Card padding={0} style={{marginBottom:20,overflow:'hidden'}}>
        {pending.length===0
          ? <View style={s.emptyRow}><Text style={s.emptyTxt}>No pending assignments 🎉</Text></View>
          : pending.map((a:any,i:number) => (
            <Pressable key={a.id} onPress={() => router.push(`/assignment/${a.id}`)}
              style={[s.aRow, i>0&&{borderTopWidth:1,borderTopColor:colors.line}]}>
              <StatusBadge priority={a.priority}/>
              <View style={{flex:1,minWidth:0}}>
                <Text style={s.aTitle} numberOfLines={1}>{a.title}</Text>
                <Text style={s.aMeta}>{a.subject_name??a.subject} · {a.due}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.inkMuted}/>
            </Pressable>
          ))
        }
      </Card>

      <SectionHeader title="This week" style={{marginBottom:10}}
        action={<Text style={s.wMonth}>{new Date().toLocaleDateString('en-IN',{month:'long',year:'numeric'})}</Text>}/>
      <Card padding={14}>
        <View style={s.wRow}>
          {['M','T','W','T','F','S','S'].map((d,i) => <Text key={i} style={s.wLbl}>{d}</Text>)}
        </View>
        <View style={s.wRow}>
          {week.map(d => {
            const key=dKey(d), isT=key===todayKey, evs=calEvents[key]??[]
            return (
              <View key={key} style={s.wCell}>
                <View style={[s.wNum, isT&&{backgroundColor:colors.accent}, !isT&&evs.length>0&&{borderWidth:1.5,borderColor:colors.line}]}>
                  <Text style={[s.wNumT, isT&&{color:'#fff'}]}>{d.getDate()}</Text>
                </View>
                <View style={{flexDirection:'row',gap:2}}>
                  {evs.slice(0,3).map((t,i) => <View key={i} style={[s.wDot,{backgroundColor:EVENT_COLORS[t]}]}/>)}
                </View>
              </View>
            )
          })}
        </View>
        <View style={s.legend}>
          {Object.entries(EVENT_COLORS).map(([t,c]) => (
            <View key={t} style={s.legItem}>
              <View style={[s.legDot,{backgroundColor:c}]}/>
              <Text style={s.legLbl}>{t==='live-session'?'Live':t==='private-session'?'Private':t.charAt(0).toUpperCase()+t.slice(1)}</Text>
            </View>
          ))}
        </View>
      </Card>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  hRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:18},
  date:{fontFamily:fonts.bodySemibold,fontSize:12.5,color:colors.inkSoft},
  greeting:{fontFamily:fonts.display,fontSize:26,color:colors.ink,letterSpacing:-0.6,marginTop:2},
  bell:{width:40,height:40,borderRadius:14,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.line,alignItems:'center',justifyContent:'center'},
  bellDot:{position:'absolute',top:7,right:8,width:8,height:8,borderRadius:99,backgroundColor:colors.accent,borderWidth:2,borderColor:'#fff'},
  heroGrad:{padding:18,borderRadius:22,overflow:'hidden'},
  heroCircle:{position:'absolute',top:-40,right:-30,width:130,height:130,borderRadius:65,backgroundColor:'rgba(255,255,255,0.07)'},
  liveDot:{width:6,height:6,borderRadius:99,backgroundColor:'#E03E1F'},
  heroKicker:{fontFamily:fonts.bodyHeavy,fontSize:11,color:'rgba(255,255,255,0.65)',letterSpacing:0.5,textTransform:'uppercase',marginBottom:6},
  heroTitle:{fontFamily:fonts.display,fontSize:21,color:'#fff',letterSpacing:-0.4,lineHeight:26},
  heroFoot:{flexDirection:'row',alignItems:'center',gap:10,marginTop:16},
  joinBtn:{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6,backgroundColor:'#fff',borderRadius:14,paddingVertical:11},
  joinText:{fontFamily:fonts.bodyHeavy,fontSize:14,color:colors.primary},
  heroML:{fontFamily:fonts.bodySemibold,fontSize:11,color:'rgba(255,255,255,0.65)'},
  heroMV:{fontFamily:fonts.bodyHeavy,fontSize:14,color:'#fff'},
  unSubRow:{flexDirection:'row',alignItems:'center',gap:5,marginBottom:6},
  unDot:{width:6,height:6,borderRadius:99},
  unSub:{fontFamily:fonts.bodyHeavy,fontSize:10,textTransform:'uppercase',letterSpacing:0.4,flex:1},
  unTopic:{fontFamily:fonts.bodyBold,fontSize:13,color:colors.ink,letterSpacing:-0.2,lineHeight:17,marginBottom:12},
  unFoot:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  unTime:{fontFamily:fonts.bodySemibold,fontSize:11,color:colors.inkMuted},
  unEta:{fontFamily:fonts.bodyHeavy,fontSize:11,color:colors.accent},
  aRow:{flexDirection:'row',alignItems:'center',gap:12,padding:14},
  aTitle:{fontFamily:fonts.bodyBold,fontSize:13.5,color:colors.ink,letterSpacing:-0.2},
  aMeta:{fontFamily:fonts.bodySemibold,fontSize:11.5,color:colors.inkMuted,marginTop:2},
  emptyRow:{padding:20,alignItems:'center'},
  emptyTxt:{fontFamily:fonts.bodySemibold,fontSize:13,color:colors.inkMuted},
  wMonth:{fontFamily:fonts.bodyBold,fontSize:11,color:colors.primary},
  wRow:{flexDirection:'row',justifyContent:'space-between'},
  wLbl:{fontFamily:fonts.bodyBold,fontSize:10,color:colors.inkMuted,textAlign:'center',width:36,marginBottom:4},
  wCell:{width:36,alignItems:'center',gap:4,paddingVertical:2},
  wNum:{width:30,height:30,borderRadius:10,alignItems:'center',justifyContent:'center'},
  wNumT:{fontFamily:fonts.bodyHeavy,fontSize:12.5,color:colors.ink},
  wDot:{width:4,height:4,borderRadius:99},
  legend:{flexDirection:'row',flexWrap:'wrap',gap:6,marginTop:12,paddingTop:10,borderTopWidth:1,borderTopColor:colors.line},
  legItem:{flexDirection:'row',alignItems:'center',gap:4},
  legDot:{width:6,height:6,borderRadius:99},
  legLbl:{fontFamily:fonts.bodySemibold,fontSize:10,color:colors.inkMuted},
})
