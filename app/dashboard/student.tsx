import { useEffect, useState } from 'react'
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { useAuth } from '../../lib/AuthContext'
import { getEnrollments } from '../../lib/api/student'

export default function StudentDashboard() {
  const { user, logout } = useAuth()
  const [enrollments, setEnrollments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getEnrollments()
      .then(setEnrollments)
      .catch(() => setEnrollments([]))
      .finally(() => setLoading(false))
  }, [])

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Hello, {user?.profile.first_name || user?.username} 👋
          </Text>
          <Text style={styles.studentId}>ID: {user?.profile.student_id}</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Enrolled Courses */}
      <Text style={styles.sectionTitle}>My Courses</Text>

      {loading ? (
        <ActivityIndicator color="#4f46e5" style={{ marginTop: 32 }} />
      ) : enrollments.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No active enrollments yet.</Text>
        </View>
      ) : (
        <FlatList
          data={enrollments}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View style={styles.courseCard}>
              <Text style={styles.courseTitle}>{item.course_title}</Text>
              {item.batch_code && (
                <Text style={styles.batchCode}>Batch: {item.batch_code}</Text>
              )}
            </View>
          )}
        />
      )}

    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f8ff', paddingTop: 60, padding: 24 },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 32,
  },
  greeting: { fontSize: 22, fontWeight: '700', color: '#1a1a2e' },
  studentId: { fontSize: 13, color: '#999', marginTop: 2 },
  logoutBtn: {
    backgroundColor: '#fee2e2', paddingHorizontal: 14,
    paddingVertical: 8, borderRadius: 8,
  },
  logoutText: { color: '#dc2626', fontWeight: '600', fontSize: 13 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a2e', marginBottom: 16 },
  courseCard: {
    backgroundColor: '#fff', borderRadius: 12, padding: 16,
    marginBottom: 12, borderLeftWidth: 4, borderLeftColor: '#4f46e5',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  courseTitle: { fontSize: 16, fontWeight: '600', color: '#1a1a2e' },
  batchCode: { fontSize: 13, color: '#666', marginTop: 4 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: '#999', fontSize: 15 },
})