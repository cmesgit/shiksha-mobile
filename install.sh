#!/bin/bash
# Run this from ~/workspace/projects/work/shiksha-mobile
# Creates all missing tab files in one go

cd ~/workspace/projects/work/shiksha-mobile

# ── (tabs)/_layout.tsx ──────────────────────────────────────────────────────
cat > "app/(tabs)/_layout.tsx" << 'EOF'
import { Tabs } from 'expo-router'
import { Platform } from 'react-native'
import { Feather } from '@expo/vector-icons'

const PRIMARY = '#0B6B78'
const MUTED   = '#8A98A0'
const LINE    = '#E8DFD2'
const ICONS: Record<string, string> = {
  index: 'home', subjects: 'book', live: 'radio', inbox: 'bell', profile: 'user',
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: PRIMARY,
      tabBarInactiveTintColor: MUTED,
      tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginTop: -2 },
      tabBarStyle: {
        backgroundColor: 'rgba(255,255,255,0.94)',
        borderTopColor: LINE, borderTopWidth: 1,
        paddingTop: 6, height: Platform.OS === 'ios' ? 84 : 64,
      },
      tabBarIcon: ({ color }) => (
        <Feather name={(ICONS[route.name] ?? 'circle') as any} size={22} color={color} style={{ marginTop: 2 }} />
      ),
    })}>
      <Tabs.Screen name="index"    options={{ title: 'Home'     }} />
      <Tabs.Screen name="subjects" options={{ title: 'Subjects' }} />
      <Tabs.Screen name="live"     options={{ title: 'Live'     }} />
      <Tabs.Screen name="inbox"    options={{ title: 'Inbox'    }} />
      <Tabs.Screen name="profile"  options={{ title: 'Profile'  }} />
    </Tabs>
  )
}
EOF

# ── (tabs)/index.tsx ────────────────────────────────────────────────────────
cat > "app/(tabs)/index.tsx" << 'EOF'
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
EOF

# ── (tabs)/subjects.tsx ─────────────────────────────────────────────────────
cat > "app/(tabs)/subjects.tsx" << 'EOF'
import React, { useState, useMemo } from 'react'
import { View, Text, TextInput, FlatList, Pressable, ScrollView, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { colors, fonts } from '../../lib/theme'
import { useApi } from '../../lib/useApi'
import { useCourse } from '../../lib/CourseContext'
import { fetchSubjects } from '../../lib/api'
import SubjectGlyph from '../../components/SubjectGlyph'
import ProgressBar from '../../components/ProgressBar'

const FILTERS = ['All','In progress','Has pending','Not started']

export default function SubjectsTab() {
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { activeCourse } = useCourse()
  const { data: raw, loading } = useApi(() => fetchSubjects(activeCourse?.id), [activeCourse?.id])
  const subjects = useMemo(() => (raw||[]).map((item:any) => ({
    id: String(item.id), name: item.name,
    teacher: item.teachers?.length ? item.teachers.map((t:any)=>t.name).join(', ') : item.teacher_name??'No teacher',
    swatch: item.swatch??item.color??colors.primary,
    emoji: item.emoji??item.initials??item.name[0],
    progress: item.progress??0, pending: item.pending_count??item.pending??0,
  })), [raw])
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState('All')
  const filtered = useMemo(() => {
    let out = subjects
    if (query) out = out.filter((s:any) => s.name.toLowerCase().includes(query.toLowerCase()))
    if (filter==='In progress') out = out.filter((s:any) => s.progress>0&&s.progress<100)
    if (filter==='Has pending') out = out.filter((s:any) => s.pending>0)
    if (filter==='Not started') out = out.filter((s:any) => s.progress===0)
    return out
  }, [subjects,query,filter])
  if (loading) return <View style={{flex:1,backgroundColor:colors.bg}}/>
  return (
    <View style={{flex:1,backgroundColor:colors.bg}}>
      <FlatList data={filtered} keyExtractor={i=>i.id} numColumns={2}
        columnWrapperStyle={{gap:10}} showsVerticalScrollIndicator={false}
        contentContainerStyle={{paddingTop:insets.top+10,paddingBottom:40,paddingHorizontal:18,gap:10}}
        ListHeaderComponent={
          <View style={{marginBottom:4}}>
            <Text style={s.sub}>{activeCourse?.name??'My courses'}</Text>
            <Text style={s.title}>Subjects</Text>
            <View style={s.search}>
              <Feather name="search" size={16} color={colors.inkMuted}/>
              <TextInput placeholder="Search" placeholderTextColor={colors.inkMuted}
                value={query} onChangeText={setQuery} style={s.searchInput} clearButtonMode="while-editing"/>
              <View style={s.cnt}><Text style={s.cntT}>{filtered.length}</Text></View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}
              contentContainerStyle={{gap:6,paddingVertical:14}}>
              {FILTERS.map(f=>(
                <Pressable key={f} onPress={()=>setFilter(f)} style={[s.chip,filter===f&&s.chipA]}>
                  <Text style={[s.chipT,filter===f&&s.chipTA]}>{f}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        }
        renderItem={({item}) => (
          <Pressable onPress={()=>router.push(`/subject/${item.id}`)} style={s.card}>
            <View style={s.cardH}>
              <SubjectGlyph subject={item} size={38} radius={12}/>
              {item.pending>0 && <View style={s.pBadge}><Text style={s.pTxt}>{item.pending} due</Text></View>}
            </View>
            <Text style={s.cardN} numberOfLines={2}>{item.name}</Text>
            <Text style={s.cardTch} numberOfLines={1}>{item.teacher}</Text>
            <View style={s.progRow}>
              <ProgressBar value={item.progress} color={item.swatch}/>
              <Text style={s.progPct}>{item.progress}%</Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  )
}
const s = StyleSheet.create({
  sub:{fontFamily:fonts.bodySemibold,fontSize:12.5,color:colors.inkSoft},
  title:{fontFamily:fonts.display,fontSize:26,color:colors.ink,letterSpacing:-0.6,marginTop:2},
  search:{marginTop:14,flexDirection:'row',alignItems:'center',gap:10,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.line,borderRadius:14,paddingHorizontal:14,paddingVertical:10},
  searchInput:{flex:1,fontFamily:fonts.body,fontSize:13.5,color:colors.ink,padding:0},
  cnt:{backgroundColor:colors.primarySoft,borderRadius:8,paddingHorizontal:8,paddingVertical:3},
  cntT:{fontFamily:fonts.bodyBold,fontSize:11,color:colors.primary},
  chip:{paddingHorizontal:12,paddingVertical:7,borderRadius:99,backgroundColor:colors.surface,borderWidth:1,borderColor:colors.line},
  chipA:{backgroundColor:colors.ink,borderColor:colors.ink},
  chipT:{fontFamily:fonts.bodyBold,fontSize:12,color:colors.inkSoft},
  chipTA:{color:'#fff'},
  card:{flex:1,padding:14,backgroundColor:colors.surface,borderRadius:18,borderWidth:1,borderColor:colors.line,gap:8},
  cardH:{flexDirection:'row',alignItems:'flex-start',justifyContent:'space-between'},
  pBadge:{backgroundColor:colors.accentSoft,paddingHorizontal:7,paddingVertical:3,borderRadius:99},
  pTxt:{fontFamily:fonts.bodyHeavy,fontSize:10,color:'#9B3A1E'},
  cardN:{fontFamily:fonts.bodyBold,fontSize:13,color:colors.ink,letterSpacing:-0.2,lineHeight:16,minHeight:32},
  cardTch:{fontFamily:fonts.bodySemibold,fontSize:11,color:colors.inkMuted},
  progRow:{flexDirection:'row',alignItems:'center',gap:8,marginTop:2},
  progPct:{fontFamily:fonts.bodyHeavy,fontSize:10.5,color:colors.inkSoft},
})
EOF

# ── (tabs)/live.tsx ─────────────────────────────────────────────────────────
cat > "app/(tabs)/live.tsx" << 'EOF'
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
EOF

# ── (tabs)/inbox.tsx ────────────────────────────────────────────────────────
cat > "app/(tabs)/inbox.tsx" << 'EOF'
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
EOF

# ── (tabs)/profile.tsx ──────────────────────────────────────────────────────
cat > "app/(tabs)/profile.tsx" << 'EOF'
import React from 'react'
import { View, Text, ScrollView, Pressable, StyleSheet, Alert } from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Feather } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, fonts, shadows } from '../../lib/theme'
import { useApi } from '../../lib/useApi'
import { useAuth } from '../../lib/AuthContext'
import { fetchProfile } from '../../lib/api'
import Card from '../../components/Card'

const MENU=[
  {key:'personal',icon:'user',label:'Personal info',href:'/private-details'},
  {key:'private',icon:'zap',label:'Private sessions',href:'/private-sessions'},
  {key:'groups',icon:'users',label:'Study groups',href:'/study-groups'},
  {key:'quizzes',icon:'layers',label:'My quizzes',href:'/quiz'},
  {key:'subs',icon:'credit-card',label:'Subscriptions',href:'/subscriptions'},
  {key:'password',icon:'lock',label:'Change password',href:'/change-password'},
  {key:'logout',icon:'log-out',label:'Sign out',destructive:true},
]
export default function ProfileTab(){
  const router=useRouter(), insets=useSafeAreaInsets()
  const {user,logout}=useAuth()
  const {data:profile}=useApi(()=>fetchProfile(),[])
  const name=profile?.full_name??user?.profile?.full_name??user?.username??'—'
  const initials=name.split(' ').map((w:string)=>w[0]).join('').slice(0,2).toUpperCase()
  const grade=profile?.current_class?`Class ${profile.current_class}`:''
  const board=profile?.board?.toUpperCase()??''
  const sid=profile?.student_id??user?.profile?.student_id??''
  const streak=profile?.streak??0
  const att=profile?.attendance_percent??null
  const handle=(item:any)=>{
    if(item.key==='logout'){
      Alert.alert('Sign out','Are you sure?',[
        {text:'Cancel',style:'cancel'},
        {text:'Sign out',style:'destructive',onPress:async()=>{try{await logout()}catch{}}},
      ]); return
    }
    if(item.href) router.push(item.href)
  }
  return (
    <ScrollView style={{flex:1,backgroundColor:colors.bg}}
      contentContainerStyle={{paddingTop:insets.top+10,paddingBottom:40,paddingHorizontal:18}}
      showsVerticalScrollIndicator={false}>
      <View style={s.hRow}>
        <Text style={s.title}>Profile</Text>
        <Pressable onPress={()=>router.push('/private-details')} style={s.editBtn}>
          <Text style={s.editT}>Edit</Text>
        </Pressable>
      </View>
      <Card padding={16} style={[s.pCard,shadows.card]}>
        <LinearGradient colors={['#FFD28B','#FF8A65']} start={{x:0,y:0}} end={{x:1,y:1}} style={s.avatar}>
          <Text style={s.avatarT}>{initials}</Text>
        </LinearGradient>
        <View style={{flex:1}}>
          <Text style={s.name} numberOfLines={1}>{name}</Text>
          <Text style={s.meta}>{[grade,board].filter(Boolean).join(' · ')}</Text>
          {!!sid&&<Text style={s.meta}>ID {sid}</Text>}
        </View>
      </Card>
      {(streak>0||att!==null)&&(
        <View style={s.stats}>
          {streak>0&&<View style={s.statC}><Feather name="zap" size={18} color={colors.accent}/><Text style={s.statV}>{streak}</Text><Text style={s.statL}>Day streak</Text></View>}
          {att!==null&&<View style={s.statC}><Feather name="check-circle" size={18} color={colors.green}/><Text style={s.statV}>{att}%</Text><Text style={s.statL}>Attendance</Text></View>}
        </View>
      )}
      <View style={s.menu}>
        {MENU.map((item,i)=>(
          <Pressable key={item.key} onPress={()=>handle(item)} style={[s.mRow,i<MENU.length-1&&s.mDiv]}>
            <View style={[s.mIcon,item.destructive&&s.mIconD]}>
              <Feather name={item.icon as any} size={16} color={item.destructive?colors.red:colors.primary}/>
            </View>
            <Text style={[s.mLabel,item.destructive&&{color:colors.red}]}>{item.label}</Text>
            <Feather name="chevron-right" size={15} color={colors.inkMuted}/>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  )
}
const s=StyleSheet.create({
  hRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:18},
  title:{fontFamily:fonts.display,fontSize:26,color:colors.ink,letterSpacing:-0.6},
  editBtn:{paddingHorizontal:14,paddingVertical:7,backgroundColor:colors.surface,borderRadius:12,borderWidth:1,borderColor:colors.line},
  editT:{fontFamily:fonts.bodyBold,fontSize:12.5,color:colors.ink},
  pCard:{flexDirection:'row',alignItems:'center',gap:14,marginBottom:14},
  avatar:{width:64,height:64,borderRadius:20,alignItems:'center',justifyContent:'center',flexShrink:0},
  avatarT:{fontFamily:fonts.display,fontSize:26,color:'#fff'},
  name:{fontFamily:fonts.display,fontSize:18,color:colors.ink,letterSpacing:-0.3},
  meta:{fontFamily:fonts.bodySemibold,fontSize:12,color:colors.inkSoft,marginTop:2},
  stats:{flexDirection:'row',gap:10,marginBottom:20},
  statC:{flex:1,backgroundColor:colors.surface,borderRadius:20,borderWidth:1,borderColor:colors.line,padding:14,alignItems:'flex-start',...shadows.card},
  statV:{fontFamily:fonts.display,fontSize:22,color:colors.ink,letterSpacing:-0.4,marginTop:8},
  statL:{fontFamily:fonts.bodyHeavy,fontSize:11,color:colors.inkSoft,textTransform:'uppercase',letterSpacing:0.3,marginTop:2},
  menu:{backgroundColor:colors.surface,borderRadius:22,borderWidth:1,borderColor:colors.line,overflow:'hidden',...shadows.card},
  mRow:{flexDirection:'row',alignItems:'center',gap:14,padding:14},
  mDiv:{borderBottomWidth:1,borderBottomColor:colors.line},
  mIcon:{width:34,height:34,borderRadius:11,backgroundColor:colors.primarySoft,alignItems:'center',justifyContent:'center'},
  mIconD:{backgroundColor:'#FBE9DD'},
  mLabel:{flex:1,fontFamily:fonts.bodyBold,fontSize:14,color:colors.ink,letterSpacing:-0.2},
})
EOF

echo ""
echo "✅ All tab files created successfully!"
ls app/'(tabs)'/
