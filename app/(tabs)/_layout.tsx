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
