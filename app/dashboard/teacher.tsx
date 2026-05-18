import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useAuth } from '../../lib/AuthContext'

export default function TeacherDashboard() {
  const { user, logout } = useAuth()

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>
        Hello, {user?.profile.first_name || user?.username} 👋
      </Text>
      <Text style={styles.role}>Teacher Dashboard</Text>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff', paddingTop: 60 },
  greeting: { fontSize: 24, fontWeight: '700', color: '#1a1a2e', marginBottom: 8 },
  role: { fontSize: 16, color: '#4f46e5', marginBottom: 32 },
  logoutBtn: {
    marginTop: 'auto', backgroundColor: '#fee2e2',
    padding: 16, borderRadius: 10, alignItems: 'center',
  },
  logoutText: { color: '#dc2626', fontWeight: '600' },
})