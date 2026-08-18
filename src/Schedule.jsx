import { useMemo, useState } from 'react'
import { IconChevron, IconPlus } from './icons'
import {
  currentWeekDates,
  formatDayDate,
  fromMinutes,
  hourList,
  isSameDay,
  lessonCardText,
  packLessons,
  toMinutes,
  visibleDayList,
  weekKeyFromOffset,
  attendanceStats,
} from './utils'

export function Schedule({
  teachers,
  lessons,
  students = [],
  attendance = [],
  settings,
  filterId,
  onFilter,
  onAddLesson,
  onEditLesson,
  onAddTeacher,
}) {
  const days = visibleDayList(settings)
  const hours = hourList(settings.workStart, settings.workEnd)
  const hourPx = settings.hourHeight
  const gridHeight = hours.length * hourPx
  const defaultStart = fromMinutes(Math.max(settings.workStart, 10) * 60)

  const [weekOffset, setWeekOffset] = useState(0)
  const [mobileDay, setMobileDay] = useState(() => {
    const today = (new Date().getDay() + 6) % 7
    return settings.visibleDays.includes(today) ? today : settings.visibleDays[0]
  })
  const dates = useMemo(() => currentWeekDates(weekOffset), [weekOffset])
  const weekKey = weekKeyFromOffset(weekOffset)
  const today = new Date()

  const activeDay = days.some((day) => day.id === mobileDay) ? mobileDay : days[0]?.id ?? 0

  const visibleLessons = filterId
    ? lessons.filter((item) => item.teacherId === filterId)
    : lessons

  const teacherMap = useMemo(
    () => Object.fromEntries(teachers.map((item) => [item.id, item])),
    [teachers],
  )

  return (
    <section className="page schedule-page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Недельная сетка</p>
          <h1>Расписание</h1>
          <p className="lede">
            На один день можно ставить несколько преподавателей. Длительность и вид карточек
            настраиваются в разделе «Настройки».
          </p>
        </div>
        <div className="head-actions">
          <label className="filter">
            Преподаватель
            <select value={filterId} onChange={(e) => onFilter(e.target.value)}>
              <option value="">Все</option>
              {teachers.map((teacher) => (
                <option key={teacher.id} value={teacher.id}>
                  {teacher.name}
                </option>
              ))}
            </select>
          </label>
          <button
            className="btn primary"
            onClick={() => {
              if (!teachers.length) {
                onAddTeacher()
                return
              }
              onAddLesson({ day: activeDay, start: defaultStart })
            }}
          >
            <IconPlus />
            Занятие
          </button>
        </div>
      </header>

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
        <div className="day-tabs" style={{ gridTemplateColumns: `repeat(${days.length}, 1fr)` }}>
          {days.map((day) => (
            <button
              key={day.id}
              className={`day-tab ${activeDay === day.id ? 'is-active' : ''} ${isSameDay(dates[day.id], today) ? 'is-today' : ''}`}
              onClick={() => setMobileDay(day.id)}
            >
              {day.short}
              <span>{formatDayDate(dates[day.id])}</span>
            </button>
          ))}
        </div>
      </div>

      {teachers.length === 0 ? (
        <div className="empty">
          <div className="empty-mark">Д</div>
          <h2>Сначала добавьте преподавателей</h2>
          <p>После этого можно будет кликать по сетке и ставить им занятия.</p>
          <button className="btn primary" onClick={onAddTeacher}>
            <IconPlus />
            Добавить преподавателя
          </button>
        </div>
      ) : (
        <div className="grid-wrap" style={{ '--days': days.length }}>
          <div className="grid-head">
            <div className="time-gutter" />
            {days.map((day) => (
              <div
                key={day.id}
                className={`day-head ${isSameDay(dates[day.id], today) ? 'is-today' : ''} ${activeDay === day.id ? 'is-mobile-on' : ''}`}
              >
                <strong>{day.full}</strong>
                <span>
                  {formatDayDate(dates[day.id])}
                  {visibleLessons.some((item) => item.day === day.id)
                    ? ` · ${new Set(visibleLessons.filter((item) => item.day === day.id).map((item) => item.teacherId)).size} преп.`
                    : ''}
                </span>
              </div>
            ))}
          </div>

          <div
            className="grid-body"
            style={{
              height: gridHeight,
              '--hour': `${hourPx}px`,
            }}
          >
            <div className="time-gutter">
              {hours.map((hour) => (
                <div key={hour} className="hour-label" style={{ height: hourPx }}>
                  {String(hour).padStart(2, '0')}:00
                </div>
              ))}
            </div>

            {days.map((day) => (
              <div
                key={day.id}
                className={`day-col ${activeDay === day.id ? 'is-mobile-on' : ''}`}
              >
                {hours.map((hour) => (
                  <button
                    key={hour}
                    type="button"
                    className="slot"
                    style={{ height: hourPx }}
                    onClick={() =>
                      onAddLesson({
                        day: day.id,
                        start: `${String(hour).padStart(2, '0')}:00`,
                      })
                    }
                    aria-label={`${day.full}, ${hour}:00`}
                  />
                ))}

                {packLessons(visibleLessons.filter((item) => item.day === day.id)).map(
                  ({ lesson, col, total }) => {
                    const teacher = teacherMap[lesson.teacherId]
                    const top =
                      ((toMinutes(lesson.start) - settings.workStart * 60) / 60) * hourPx
                    const height = Math.max(
                      ((toMinutes(lesson.end) - toMinutes(lesson.start)) / 60) * hourPx - 4,
                      28,
                    )
                    const text = lessonCardText(lesson, teacher, settings)
                    const stats = attendanceStats(lesson, students, attendance, weekKey)
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        className="lesson"
                        style={{
                          top,
                          height,
                          left: `calc(4px + ${col} * ((100% - 22px) / ${total}))`,
                          width: `calc((100% - 22px) / ${total} - 3px)`,
                          background: teacher?.color ?? '#1a3c32',
                        }}
                        onClick={(event) => {
                          event.stopPropagation()
                          onEditLesson(lesson, weekKey)
                        }}
                      >
                        {settings.showTime && <span className="lesson-time">{text.time}</span>}
                        <span className="lesson-title">{text.title}</span>
                        {text.meta && <span className="lesson-meta">{text.meta}</span>}
                        {(stats.coming > 0 || stats.present > 0) && (
                          <span className="lesson-meta">
                            {stats.coming > 0 ? `${stats.coming} будут` : ''}
                            {stats.coming > 0 && stats.present > 0 ? ' · ' : ''}
                            {stats.present > 0 ? `${stats.present} пришли` : ''}
                          </span>
                        )}
                      </button>
                    )
                  },
                )}
                <div className="add-strip">
                  {hours.map((hour) => (
                    <button
                      key={hour}
                      type="button"
                      className="add-hour"
                      style={{ height: hourPx }}
                      title="Добавить ещё преподавателя"
                      onClick={() =>
                        onAddLesson({
                          day: day.id,
                          start: `${String(hour).padStart(2, '0')}:00`,
                        })
                      }
                    >
                      +
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
