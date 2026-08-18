import { useState } from 'react'
import {
  attendanceRecord,
  attendanceStats,
  initials,
  lessonRoster,
} from './utils'

export function AttendancePanel({
  lesson,
  students,
  attendance,
  weekKey,
  onAttendance,
}) {
  const [addId, setAddId] = useState('')
  const roster = lessonRoster(lesson, students, attendance, weekKey)
  const stats = attendanceStats(lesson, students, attendance, weekKey)
  const extras = students.filter((student) => !roster.some((item) => item.id === student.id))

  function patch(studentId, fields) {
    const current = attendanceRecord(attendance, lesson.id, studentId, weekKey)
    onAttendance({
      lessonId: lesson.id,
      studentId,
      weekKey,
      rsvp: current?.rsvp ?? null,
      present: current?.present ?? null,
      ...fields,
    })
  }

  function addStudent() {
    if (!addId) return
    patch(addId, {})
    setAddId('')
  }

  if (!lesson?.id) {
    return <p className="hint">Сначала сохраните занятие — потом можно отмечать явку.</p>
  }

  return (
    <div className="attendance">
      <div className="attendance-summary">
        <span>{stats.coming} придут</span>
        <span>{stats.skip} не смогут</span>
        <span>{stats.present} пришли</span>
        <span>{stats.absent} не пришли</span>
      </div>

      {!lesson.group && roster.length === 0 && (
        <p className="hint">Укажите группу в слоте или добавьте ученика вручную.</p>
      )}

      <div className="roster">
        {roster.map((student) => {
          const record = attendanceRecord(attendance, lesson.id, student.id, weekKey)
          return (
            <div key={student.id} className="roster-row">
              <span className="avatar small" style={{ background: '#3d5a80' }}>
                {initials(student.name)}
              </span>
              <div className="roster-who">
                <strong>{student.name}</strong>
                <em>
                  {record?.rsvp === 'coming' && 'Написал: приду'}
                  {record?.rsvp === 'skip' && 'Написал: не смогу'}
                  {!record?.rsvp && 'Пока не отметился'}
                </em>
              </div>
              <div className="roster-actions">
                <button
                  type="button"
                  className={`chip-btn ${record?.present === true ? 'is-on' : ''}`}
                  onClick={() =>
                    patch(student.id, { present: record?.present === true ? null : true })
                  }
                >
                  Пришёл
                </button>
                <button
                  type="button"
                  className={`chip-btn ${record?.present === false ? 'is-skip' : ''}`}
                  onClick={() =>
                    patch(student.id, { present: record?.present === false ? null : false })
                  }
                >
                  Не пришёл
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {extras.length > 0 && (
        <div className="preset-input">
          <select value={addId} onChange={(e) => setAddId(e.target.value)}>
            <option value="">Добавить ученика на это занятие</option>
            {extras.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name}
                {student.group ? ` · ${student.group}` : ''}
              </option>
            ))}
          </select>
          <button type="button" className="btn ghost" onClick={addStudent} disabled={!addId}>
            Добавить
          </button>
        </div>
      )}
    </div>
  )
}
