import { useMemo, useState } from 'react'
import { IconChevron } from './icons'
import {
  DAYS,
  attendanceRecord,
  currentWeekDates,
  formatDayDate,
  initials,
  lessonsForStudent,
  weekKeyFromOffset,
} from './utils'

const ME_KEY = 'diales-student-me'

export function CheckIn({
  students,
  lessons,
  teachers,
  attendance,
  settings,
  onAttendance,
}) {
  const [weekOffset, setWeekOffset] = useState(0)
  const [query, setQuery] = useState('')
  const [studentId, setStudentId] = useState(() => localStorage.getItem(ME_KEY) || '')
  const weekKey = weekKeyFromOffset(weekOffset)
  const dates = useMemo(() => currentWeekDates(weekOffset), [weekOffset])
  const student = students.find((item) => item.id === studentId)

  const filtered = students.filter((item) =>
    item.name.toLowerCase().includes(query.trim().toLowerCase()),
  )

  const myLessons = student
    ? lessonsForStudent(student, lessons, attendance, weekKey).filter((lesson) =>
        settings.visibleDays.includes(lesson.day),
      )
    : []

  function pickStudent(id) {
    setStudentId(id)
    localStorage.setItem(ME_KEY, id)
  }

  function setRsvp(lessonId, rsvp) {
    const current = attendanceRecord(attendance, lessonId, student.id, weekKey)
    onAttendance({
      lessonId,
      studentId: student.id,
      weekKey,
      rsvp: current?.rsvp === rsvp ? null : rsvp,
      present: current?.present ?? null,
    })
  }

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Для учеников</p>
          <h1>Я приду</h1>
          <p className="lede">Выберите себя в списке и отметьте занятия на эту неделю.</p>
        </div>
        {student && (
          <button
            className="btn ghost"
            onClick={() => {
              setStudentId('')
              localStorage.removeItem(ME_KEY)
            }}
          >
            Это не я
          </button>
        )}
      </header>

      {!student ? (
        <>
          <label className="filter checkin-search">
            Найти себя
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Начните вводить фамилию"
            />
          </label>
          {students.length === 0 ? (
            <div className="empty">
              <h2>Сначала добавьте учеников</h2>
              <p>Администратор добавляет состав в разделе «Ученики».</p>
            </div>
          ) : (
            <div className="name-list">
              {filtered.map((item) => (
                <button key={item.id} type="button" className="name-card" onClick={() => pickStudent(item.id)}>
                  <span className="avatar" style={{ background: '#3d5a80' }}>
                    {initials(item.name)}
                  </span>
                  <span>
                    <strong>{item.name}</strong>
                    <em>{item.group || 'без группы'}</em>
                  </span>
                </button>
              ))}
              {filtered.length === 0 && <p className="hint">Никого не нашли.</p>}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="week-bar">
            <div className="week-nav">
              <button className="icon-btn" onClick={() => setWeekOffset((n) => n - 1)} aria-label="Предыдущая неделя">
                <IconChevron dir="left" />
              </button>
              <button className="week-now" onClick={() => setWeekOffset(0)}>
                {weekOffset === 0 ? 'Эта неделя' : 'Вернуться к текущей'}
              </button>
              <button className="icon-btn" onClick={() => setWeekOffset((n) => n + 1)} aria-label="Следующая неделя">
                <IconChevron dir="right" />
              </button>
            </div>
            <p className="checkin-who">
              {student.name}
              {student.group ? ` · группа ${student.group}` : ''}
            </p>
          </div>

          {myLessons.length === 0 ? (
            <div className="empty">
              <h2>На эту неделю занятий нет</h2>
              <p>
                {student.group
                  ? `В расписании нет слотов для группы «${student.group}».`
                  : 'Укажите группу в карточке ученика — тогда занятия подтянутся сами.'}
              </p>
            </div>
          ) : (
            <div className="checkin-list">
              {myLessons.map((lesson) => {
                const teacher = teachers.find((item) => item.id === lesson.teacherId)
                const record = attendanceRecord(attendance, lesson.id, student.id, weekKey)
                return (
                  <article key={lesson.id} className="checkin-card">
                    <div>
                      <p className="eyebrow">
                        {DAYS[lesson.day].full} · {formatDayDate(dates[lesson.day])}
                      </p>
                      <h3>
                        {lesson.start}–{lesson.end}
                      </h3>
                      <p>
                        {lesson.subject || teacher?.subjects || 'Занятие'}
                        {teacher ? ` · ${teacher.name}` : ''}
                        {lesson.room ? ` · каб. ${lesson.room}` : ''}
                      </p>
                      {record?.present === true && <p className="status ok">Учитель отметил: пришёл</p>}
                      {record?.present === false && <p className="status no">Учитель отметил: не пришёл</p>}
                    </div>
                    <div className="checkin-actions">
                      <button
                        type="button"
                        className={`chip-btn ${record?.rsvp === 'coming' ? 'is-on' : ''}`}
                        onClick={() => setRsvp(lesson.id, 'coming')}
                      >
                        Приду
                      </button>
                      <button
                        type="button"
                        className={`chip-btn ${record?.rsvp === 'skip' ? 'is-skip' : ''}`}
                        onClick={() => setRsvp(lesson.id, 'skip')}
                      >
                        Не смогу
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}
    </section>
  )
}
