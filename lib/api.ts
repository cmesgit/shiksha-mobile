import axios from 'axios'

const api = axios.create({
  baseURL: 'https://api.shikshacom.com/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const orig = error.config
    if (error.response?.status === 401 && !orig._retry) {
      orig._retry = true
      try {
        await api.post('/accounts/refresh/')
        return api(orig)
      } catch {}
    }
    return Promise.reject(error)
  }
)

export default api

// ── Dashboard ──────────────────────────────────────────────────────────────
export const fetchDashboard = (courseId: string) =>
  api.get(`/dashboard/?course_id=${courseId}`).then((r) => r.data)

// ── Subjects ───────────────────────────────────────────────────────────────
export const fetchSubjects = (courseId: string) =>
  api.get(`/courses/${courseId}/subjects/`).then((r) => r.data)

export const fetchSubjectDetail = (subjectId: string) =>
  api.get(`/courses/subjects/${subjectId}/`).then((r) => r.data)

// ── Live sessions ──────────────────────────────────────────────────────────
export const fetchLiveSessions = (courseId: string) =>
  api.get(`/livestream/student/sessions/?course_id=${courseId}`)
    .then((r) => (r.data || []).sort((a: any, b: any) =>
      new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
    ))

// ── Assignments ────────────────────────────────────────────────────────────
export const fetchAssignments = (subjectId?: string) =>
  api.get(subjectId
    ? `/assignments/subject/${subjectId}/`
    : `/assignments/courses/`
  ).then((r) => r.data)

export const fetchAssignment = (assignmentId: string) =>
  api.get(`/assignments/${assignmentId}/`).then((r) => r.data)

export const submitAssignment = (assignmentId: string, file: any) => {
  const form = new FormData()
  form.append('submitted_file', file)
  return api.post(`/assignments/${assignmentId}/submit/`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

// ── Quizzes ────────────────────────────────────────────────────────────────
export const fetchQuizSubjects = () =>
  api.get('/student/quiz-subjects/').then((r) => r.data)

export const fetchQuizzes = (subjectId?: string) =>
  api.get('/student/quizzes/', {
    params: subjectId ? { subject: subjectId } : {}
  }).then((r) => r.data)

export const fetchQuiz = (quizId: string) =>
  api.get(`/quizzes/${quizId}/`).then((r) => r.data)

export const startQuiz = (quizId: string) =>
  api.post(`/quizzes/${quizId}/start/`).then((r) => r.data)

export const submitQuiz = (quizId: string, answers: any) =>
  api.post(`/student/quizzes/${quizId}/submit/`, { answers }).then((r) => r.data)

// ── Activity / Notifications ───────────────────────────────────────────────
export const fetchNotifications = () =>
  api.get('/activity/feed/').then((r) => r.data.results ?? r.data)

export const markNotificationRead = (id: string) =>
  api.patch(`/activity/feed/${id}/read/`)

export const markAllNotificationsRead = () =>
  api.post('/activity/feed/read-all/')

// ── Profile ────────────────────────────────────────────────────────────────
export const fetchProfile = () =>
  api.get('/accounts/student/profile/').then((r) => r.data)

export const updateProfile = (payload: any) =>
  api.patch('/accounts/student/profile/', payload).then((r) => r.data)

// ── Teachers ───────────────────────────────────────────────────────────────
export const fetchTeachers = () =>
  api.get('/accounts/teachers/').then((r) => r.data)

export const fetchTeacher = (id: string) =>
  api.get(`/accounts/teachers/${id}/`).then((r) => r.data)

// ── Private sessions ───────────────────────────────────────────────────────
export const fetchPrivateSessions = () =>
  api.get('/sessions/private/').then((r) => r.data)

// ── Study groups ───────────────────────────────────────────────────────────
export const fetchStudyGroups = () =>
  api.get('/sessions/study-groups/').then((r) => r.data)
