import { useRef, useState } from 'react'
import { CheckIn } from './CheckIn'
import { LessonModal } from './LessonModal'
import { Schedule } from './Schedule'
import { Settings } from './Settings'
import { StudentModal } from './StudentModal'
import { Students } from './Students'
import { TeacherModal } from './TeacherModal'
import { Teachers } from './Teachers'
import {
  IconCalendar,
  IconCheck,
  IconDownload,
  IconPrint,
  IconSettings,
  IconStudent,
  IconUpload,
  IconUsers,
} from './icons'
import { useStore } from './store'
import { TEACHER_COLORS, plural, uniqueGroups, weekKeyFromOffset } from './utils'

const NAV = [
  { id: 'schedule', label: 'Сетка', Icon: IconCalendar },
  { id: 'teachers', label: 'Учителя', Icon: IconUsers },
  { id: 'students', label: 'Ученики', Icon: IconStudent },
  { id: 'checkin', label: 'Я приду', Icon: IconCheck },
  { id: 'settings', label: 'Ещё', Icon: IconSettings },
]

export default function App() {
  const store = useStore()
  const [page, setPage] = useState('schedule')
  const [teacherModal, setTeacherModal] = useState(null)
  const [studentModal, setStudentModal] = useState(null)
  const [lessonModal, setLessonModal] = useState(null)
  const [filterId, setFilterId] = useState('')
  const [editingName, setEditingName] = useState(false)
  const fileRef = useRef(null)

  const suggestedColor = TEACHER_COLORS[store.teachers.length % TEACHER_COLORS.length]

  function saveTeacher(payload) {
    if (payload.id) store.updateTeacher(payload)
    else store.addTeacher(payload)
    setTeacherModal(null)
  }

  function saveStudent(payload) {
    if (payload.id) store.updateStudent(payload)
    else store.addStudent(payload)
    setStudentModal(null)
  }

  function saveLesson(payload) {
    const teacherIds = payload.teacherIds?.length
      ? payload.teacherIds
      : payload.teacherId
        ? [payload.teacherId]
        : []
    const shared = { ...payload }
    delete shared.teacherIds
    delete shared.teacherId

    if (payload.id) {
      store.updateLesson({ ...shared, id: payload.id, teacherId: teacherIds[0] })
    } else {
      store.addLessons(
        teacherIds.map((teacherId) => {
          const teacher = store.teachers.find((item) => item.id === teacherId)
          return {
            ...shared,
            teacherId,
            subject:
              shared.subject ||
              teacher?.subjects?.split(',')[0]?.trim() ||
              '',
          }
        }),
      )
    }
    setLessonModal(null)
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(store.exportData(), null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `diales-raspisanie.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  function importBackup(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result))
        if (!Array.isArray(data.teachers) || !Array.isArray(data.lessons)) {
          alert('В файле нет списка преподавателей или занятий.')
          return
        }
        if (confirm('Заменить текущие данные импортированным расписанием?')) {
          store.importData(data)
        }
      } catch {
        alert('Не удалось прочитать файл.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo" aria-hidden="true">
            Д
          </div>
          {editingName ? (
            <input
              className="brand-input"
              autoFocus
              defaultValue={store.centerName}
              onBlur={(e) => {
                const name = e.target.value.trim() || 'Диалес'
                store.renameCenter(name)
                setEditingName(false)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur()
              }}
            />
          ) : (
            <button className="brand-name" onClick={() => setEditingName(true)} title="Переименовать центр">
              <strong>{store.centerName}</strong>
              <span>учебный центр</span>
            </button>
          )}
        </div>

        <nav className="nav">
          {NAV.map(({ id, label, Icon }) => (
            <button
              key={id}
              className={page === id ? 'is-active' : ''}
              onClick={() => setPage(id)}
            >
              <Icon />
              {id === 'teachers' ? 'Преподаватели' : id === 'settings' ? 'Настройки' : label}
              {id === 'teachers' && <em>{store.teachers.length}</em>}
              {id === 'students' && <em>{store.students.length}</em>}
            </button>
          ))}
        </nav>

        <div className="side-stats">
          <div>
            <b>{store.lessons.length}</b>
            <span>{plural(store.lessons.length, 'занятие', 'занятия', 'занятий')} в неделю</span>
          </div>
          <div>
            <b>{store.teachers.length}</b>
            <span>в команде</span>
          </div>
        </div>

        <div className="side-tools">
          <button className="tool" onClick={() => window.print()}>
            <IconPrint /> Печать
          </button>
          <button className="tool" onClick={exportBackup}>
            <IconDownload /> Сохранить копию
          </button>
          <button className="tool" onClick={() => fileRef.current?.click()}>
            <IconUpload /> Загрузить копию
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={importBackup}
          />
        </div>
      </aside>

      <main className="main">
        {page === 'schedule' ? (
          <Schedule
            teachers={store.teachers}
            lessons={store.lessons}
            students={store.students}
            attendance={store.attendance}
            settings={store.settings}
            filterId={filterId}
            onFilter={setFilterId}
            onAddTeacher={() => {
              setPage('teachers')
              setTeacherModal({ mode: 'create' })
            }}
            onAddLesson={(seed) => setLessonModal({ mode: 'create', seed })}
            onEditLesson={(lesson, weekKey) => setLessonModal({ mode: 'edit', lesson, weekKey })}
          />
        ) : page === 'teachers' ? (
          <Teachers
            teachers={store.teachers}
            lessons={store.lessons}
            onAdd={() => setTeacherModal({ mode: 'create' })}
            onEdit={(teacher) => setTeacherModal({ mode: 'edit', teacher })}
          />
        ) : page === 'students' ? (
          <Students
            students={store.students}
            onAdd={() => setStudentModal({ mode: 'create' })}
            onEdit={(student) => setStudentModal({ mode: 'edit', student })}
            onCheckIn={() => setPage('checkin')}
          />
        ) : page === 'checkin' ? (
          <CheckIn
            students={store.students}
            lessons={store.lessons}
            teachers={store.teachers}
            attendance={store.attendance}
            settings={store.settings}
            onAttendance={store.upsertAttendance}
          />
        ) : (
          <Settings settings={store.settings} onChange={store.updateSettings} />
        )}
      </main>

      <nav className="bottom-nav" aria-label="Основное меню">
        {NAV.map(({ id, label, Icon }) => (
          <button
            key={id}
            className={page === id ? 'is-active' : ''}
            onClick={() => setPage(id)}
          >
            <Icon size={22} />
            {label}
          </button>
        ))}
      </nav>

      {teacherModal && (
        <TeacherModal
          teacher={teacherModal.teacher}
          suggestedColor={suggestedColor}
          onClose={() => setTeacherModal(null)}
          onSave={saveTeacher}
          onDelete={(id) => {
            store.removeTeacher(id)
            setTeacherModal(null)
            if (filterId === id) setFilterId('')
          }}
        />
      )}

      {studentModal && (
        <StudentModal
          student={studentModal.student}
          groups={uniqueGroups(store.students, store.lessons)}
          onClose={() => setStudentModal(null)}
          onSave={saveStudent}
          onDelete={(id) => {
            store.removeStudent(id)
            setStudentModal(null)
          }}
        />
      )}

      {lessonModal && (
        <LessonModal
          lesson={
            store.lessons.find((item) => item.id === lessonModal.lesson?.id) ?? lessonModal.lesson
          }
          seed={lessonModal.seed}
          teachers={store.teachers}
          lessons={store.lessons}
          students={store.students}
          attendance={store.attendance}
          weekKey={lessonModal.weekKey ?? weekKeyFromOffset(0)}
          settings={store.settings}
          onClose={() => setLessonModal(null)}
          onSave={saveLesson}
          onAttendance={store.upsertAttendance}
          onDelete={(id) => {
            store.removeLesson(id)
            setLessonModal(null)
          }}
        />
      )}
    </div>
  )
}
