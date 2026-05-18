import React, { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext'
import api from './api'

interface Course {
  id: string
  name: string
  code: string
}

interface CourseContextType {
  courses: Course[]
  activeCourse: Course | null
  setActiveCourse: (c: Course) => void
  loading: boolean
}

const CourseContext = createContext<CourseContextType>({
  courses: [],
  activeCourse: null,
  setActiveCourse: () => {},
  loading: true,
})

export function CourseProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth()
  const [courses, setCourses]           = useState<Course[]>([])
  const [activeCourse, setActiveCourse] = useState<Course | null>(null)
  const [loading, setLoading]           = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      setCourses([])
      setActiveCourse(null)
      setLoading(false)
      return
    }

    // /api/courses/my/ returns enrolled courses with real course IDs
    api.get('/courses/my/')
      .then((res) => {
        const data = res.data
        const raw = Array.isArray(data) ? data : data.results ?? []
        const list: Course[] = raw.map((c: any) => ({
          id:   String(c.id),
          name: c.title ?? c.name ?? 'Unknown',
          code: c.batch_code ?? c.code ?? '',
        }))
        console.log('Courses loaded:', JSON.stringify(list))
        setCourses(list)
        setActiveCourse(list[0] ?? null)
      })
      .catch((e) => console.error('CourseContext error:', e?.message))
      .finally(() => setLoading(false))
  }, [user, authLoading])

  return (
    <CourseContext.Provider value={{ courses, activeCourse, setActiveCourse, loading }}>
      {children}
    </CourseContext.Provider>
  )
}

export const useCourse = () => useContext(CourseContext)
