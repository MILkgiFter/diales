import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { DEFAULT_SETTINGS, TEACHER_COLORS, normalizeSettings, uid } from './utils'

const STORAGE_KEY = 'diales-schedule-v1'

const StoreContext = createContext(null)

const emptyState = {
  centerName: 'Диалес',
  teachers: [],
  students: [],
  lessons: [],
  attendance: [],
  settings: DEFAULT_SETTINGS,
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyState
    const parsed = JSON.parse(raw)
    return {
      ...emptyState,
      ...parsed,
      teachers: Array.isArray(parsed.teachers) ? parsed.teachers : [],
      students: Array.isArray(parsed.students) ? parsed.students : [],
      lessons: Array.isArray(parsed.lessons) ? parsed.lessons : [],
      attendance: Array.isArray(parsed.attendance) ? parsed.attendance : [],
      settings: normalizeSettings(parsed.settings),
    }
  } catch {
    return emptyState
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'add-teacher':
      return { ...state, teachers: [...state.teachers, action.teacher] }
    case 'update-teacher':
      return {
        ...state,
        teachers: state.teachers.map((item) =>
          item.id === action.teacher.id ? action.teacher : item,
        ),
      }
    case 'remove-teacher':
      return {
        ...state,
        teachers: state.teachers.filter((item) => item.id !== action.id),
        lessons: state.lessons.filter((item) => item.teacherId !== action.id),
        attendance: state.attendance.filter(
          (item) => !state.lessons.some((lesson) => lesson.teacherId === action.id && lesson.id === item.lessonId),
        ),
      }
    case 'add-student':
      return { ...state, students: [...state.students, action.student] }
    case 'update-student':
      return {
        ...state,
        students: state.students.map((item) =>
          item.id === action.student.id ? action.student : item,
        ),
      }
    case 'remove-student':
      return {
        ...state,
        students: state.students.filter((item) => item.id !== action.id),
        attendance: state.attendance.filter((item) => item.studentId !== action.id),
      }
    case 'add-lesson':
      return { ...state, lessons: [...state.lessons, action.lesson] }
    case 'add-lessons':
      return { ...state, lessons: [...state.lessons, ...action.lessons] }
    case 'update-lesson':
      return {
        ...state,
        lessons: state.lessons.map((item) =>
          item.id === action.lesson.id ? action.lesson : item,
        ),
      }
    case 'remove-lesson':
      return {
        ...state,
        lessons: state.lessons.filter((item) => item.id !== action.id),
        attendance: state.attendance.filter((item) => item.lessonId !== action.id),
      }
    case 'upsert-attendance': {
      const record = action.record
      const index = state.attendance.findIndex(
        (item) =>
          item.lessonId === record.lessonId &&
          item.studentId === record.studentId &&
          item.weekKey === record.weekKey,
      )
      const attendance = [...state.attendance]
      if (index === -1) {
        attendance.push({
          id: uid(),
          rsvp: null,
          present: null,
          ...record,
        })
      } else {
        attendance[index] = { ...attendance[index], ...record }
      }
      return { ...state, attendance }
    }
    case 'import':
      return {
        ...emptyState,
        ...action.data,
        teachers: action.data.teachers ?? [],
        students: action.data.students ?? [],
        lessons: action.data.lessons ?? [],
        attendance: action.data.attendance ?? [],
        settings: normalizeSettings(action.data.settings),
      }
    case 'rename-center':
      return { ...state, centerName: action.name }
    case 'update-settings':
      return {
        ...state,
        settings: normalizeSettings({ ...state.settings, ...action.settings }),
      }
    default:
      return state
  }
}

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, loadState)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const api = useMemo(() => {
    const nextColor = () =>
      TEACHER_COLORS[state.teachers.length % TEACHER_COLORS.length]

    return {
      ...state,
      addTeacher(payload) {
        const teacher = {
          id: uid(),
          color: nextColor(),
          subjects: '',
          phone: '',
          email: '',
          ...payload,
        }
        dispatch({ type: 'add-teacher', teacher })
        return teacher
      },
      updateTeacher(teacher) {
        dispatch({ type: 'update-teacher', teacher })
      },
      removeTeacher(id) {
        dispatch({ type: 'remove-teacher', id })
      },
      addStudent(payload) {
        const student = {
          id: uid(),
          group: '',
          phone: '',
          notes: '',
          ...payload,
        }
        dispatch({ type: 'add-student', student })
        return student
      },
      updateStudent(student) {
        dispatch({ type: 'update-student', student })
      },
      removeStudent(id) {
        dispatch({ type: 'remove-student', id })
      },
      addLesson(payload) {
        const lesson = { id: uid(), room: '', group: '', notes: '', ...payload }
        dispatch({ type: 'add-lesson', lesson })
        return lesson
      },
      addLessons(payloads) {
        const lessons = payloads.map((payload) => ({
          id: uid(),
          room: '',
          group: '',
          notes: '',
          ...payload,
        }))
        dispatch({ type: 'add-lessons', lessons })
        return lessons
      },
      updateLesson(lesson) {
        dispatch({ type: 'update-lesson', lesson })
      },
      removeLesson(id) {
        dispatch({ type: 'remove-lesson', id })
      },
      upsertAttendance(record) {
        dispatch({ type: 'upsert-attendance', record })
      },
      importData(data) {
        dispatch({ type: 'import', data })
      },
      exportData() {
        return {
          centerName: state.centerName,
          teachers: state.teachers,
          students: state.students,
          lessons: state.lessons,
          attendance: state.attendance,
          settings: state.settings,
          exportedAt: new Date().toISOString(),
        }
      },
      renameCenter(name) {
        dispatch({ type: 'rename-center', name })
      },
      updateSettings(settings) {
        dispatch({ type: 'update-settings', settings })
      },
    }
  }, [state])

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>
}

export function useStore() {
  const value = useContext(StoreContext)
  if (!value) throw new Error('StoreProvider is missing')
  return value
}
