// src/lib/api/index.js
// Central API client for Shiksha Student mobile app.
// Auth: httpOnly cookies (withCredentials: true) — matches Django CookieJWTAuthentication
// Base: https://api.shikshacom.com/api

import axios from 'axios';

const client = axios.create({
  baseURL: 'https://api.shikshacom.com/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Auto-refresh on 401
client.interceptors.response.use(
  (res) => res,
  async (err) => {
    const orig = err.config;
    if (err.response?.status === 401 && !orig._retry) {
      orig._retry = true;
      try {
        await client.post('/accounts/refresh/');
        return client(orig);
      } catch {
        // refresh failed — let the caller handle logout
      }
    }
    return Promise.reject(err);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const login = (email, password) =>
  client.post('/accounts/login/', { email, password }).then((r) => r.data.user);

export const logout = () =>
  client.post('/accounts/logout/');

export const getMe = () =>
  client.get('/accounts/me/').then((r) => r.data);

// ─── Courses (derived from /me/ enrollments) ─────────────────────────────────
export const fetchCourses = () =>
  client.get('/accounts/me/').then((r) =>
    (r.data.enrollments || []).map((e) => ({
      id:   e.id,
      name: e.course_title,
      code: e.batch_code,
    }))
  );

export const fetchActiveCourse = () =>
  fetchCourses().then((list) => list[0] ?? null);

// ─── Dashboard ───────────────────────────────────────────────────────────────
export const fetchDashboard = (courseId) =>
  client.get(`/dashboard/?course_id=${courseId}`).then((r) => r.data);

// ─── Subjects ────────────────────────────────────────────────────────────────
export const fetchSubjects = (courseId) =>
  client.get(`/courses/${courseId}/subjects/`).then((r) => r.data);

export const fetchSubjectDetail = (subjectId) =>
  client.get(`/courses/subjects/${subjectId}/`).then((r) => r.data);

// ─── Live sessions ───────────────────────────────────────────────────────────
export const fetchLiveSessions = (courseId) =>
  client
    .get(`/livestream/student/sessions/?course_id=${courseId}`)
    .then((r) =>
      (r.data || []).sort(
        (a, b) => new Date(a.start_time) - new Date(b.start_time)
      )
    );

export const joinLiveSession = (sessionId) =>
  client
    .post(`/livestream/student/sessions/${sessionId}/join/`)
    .then((r) => r.data);

// ─── Assignments ─────────────────────────────────────────────────────────────
export const fetchAssignments = (subjectId) =>
  client
    .get(subjectId ? `/assignments/subject/${subjectId}/` : '/assignments/')
    .then((r) => r.data);

export const fetchAssignment = (assignmentId) =>
  client.get(`/assignments/${assignmentId}/`).then((r) => r.data);

// ─── Quizzes ─────────────────────────────────────────────────────────────────
export const fetchQuizSubjects = () =>
  client.get('/student/quiz-subjects/').then((r) => r.data);

export const fetchQuizzes = (subjectId) =>
  client
    .get('/student/quizzes/', {
      params: subjectId ? { subject: subjectId } : {},
    })
    .then((r) => r.data);

export const fetchQuiz = (quizId) =>
  client.get(`/student/quizzes/${quizId}/`).then((r) => r.data);

export const startQuiz = (quizId) =>
  client.post(`/quizzes/${quizId}/start/`).then((r) => r.data);

export const submitQuiz = (quizId, answers) =>
  client.post(`/quizzes/${quizId}/submit/`, { answers }).then((r) => r.data);

// ─── Recordings ──────────────────────────────────────────────────────────────
export const fetchRecordings = (subjectId) =>
  client
    .get(`/courses/subjects/${subjectId}/recordings/`)
    .then((r) => r.data);

export const fetchRecording = (videoId) =>
  client.get(`/courses/recordings/${videoId}/`).then((r) => r.data);

export const fetchRecordingProgress = (videoId) =>
  client.get(`/courses/recordings/${videoId}/progress/`).then((r) => r.data);

export const saveRecordingProgress = (videoId, position) =>
  client.post(`/courses/recordings/${videoId}/progress/save/`, {
    last_position: position,
  });

// ─── Notifications ───────────────────────────────────────────────────────────
export const fetchNotifications = () =>
  client.get('/notifications/').then((r) => r.data);

export const markNotificationRead = (id) =>
  client.patch(`/notifications/${id}/`, { read: true });

// ─── Private sessions ────────────────────────────────────────────────────────
export const fetchPrivateSessions = () =>
  client.get('/sessions/private/').then((r) => r.data);

// ─── Study groups ────────────────────────────────────────────────────────────
export const fetchStudyGroups = () =>
  client.get('/sessions/study-groups/').then((r) => r.data);

// ─── Profile ─────────────────────────────────────────────────────────────────
export const fetchProfile = () =>
  client.get('/accounts/student/profile/').then((r) => r.data);

export const updateProfile = (payload) =>
  client.patch('/accounts/student/profile/', payload).then((r) => r.data);
