import api from '../api'

export async function getEnrollments() {
  const response = await api.get('/me/')
  return response.data.enrollments
}