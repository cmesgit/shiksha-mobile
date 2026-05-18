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
