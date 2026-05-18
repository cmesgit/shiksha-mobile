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
