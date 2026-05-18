import {
  BricolageGrotesque_500Medium,
  BricolageGrotesque_700Bold,
} from '@expo-google-fonts/bricolage-grotesque'
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans'
import { Stack, router, useSegments } from 'expo-router'
import { useEffect } from 'react'
import { Text, View } from 'react-native'
import { AuthProvider, useAuth } from '../lib/AuthContext'
import { CourseProvider } from '../lib/CourseContext'

// AuthGate must be a child of AuthProvider — not inside RootLayout itself
function AuthGate() {
  const { user, loading } = useAuth()
  const segments = useSegments()

  useEffect(() => {
    if (loading) return
    const inTabs = segments[0] === '(tabs)'
    if (!user && inTabs) {
      router.replace('/')
    } else if (user && !inTabs) {
      router.replace('/(tabs)')
    }
  }, [user, loading, segments])

  return null
}

function RootLayoutInner() {
  return (
    <CourseProvider>
      <AuthGate />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index"     />
        <Stack.Screen name="(tabs)"    />
        
      </Stack>
    </CourseProvider>
  )
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    BricolageGrotesque_500Medium,
    BricolageGrotesque_700Bold,
  })

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: '#F3EEE5',
        justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#52666E' }}>Loading…</Text>
      </View>
    )
  }

  return (
    <AuthProvider>
      <RootLayoutInner />
    </AuthProvider>
  )
}
