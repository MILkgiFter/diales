import { useEffect, useMemo, useState } from 'react'
import { AttendancePanel } from './AttendancePanel'
import { IconClose } from './icons'
import {
  durationLabel,
  fromMinutes,
  generateTimes,
  roomBusy,
  teacherBusy,
  toMinutes,
  visibleDayList,
} from './utils'

function emptyForm(seed, lesson, settings) {
  const start = lesson?.start ?? seed?.start ?? fromMinutes(Math.max(settings.workStart, 10) * 60)
  const startMins = toMinutes(start)
  const endLimit = settings.workEnd * 60
  const end =
    lesson?.end ??
    seed?.end ??
    fromMinutes(Math.min(startMins + settings.defaultDuration, endLimit))
  const teacherIds = lesson
    ? [lesson.teacherId]
    : seed?.teacherId
      ? [seed.teacherId]
      : []

  return {
    teacherIds,
    day: lesson?.day ?? seed?.day ?? settings.visibleDays[0] ?? 0,
    start,
    end,
    subject: lesson?.subject ?? seed?.subject ?? '',
    group: lesson?.group ?? seed?.group ?? '',
    room: lesson?.room ?? seed?.room ?? '',
    notes: lesson?.notes ?? seed?.notes ?? '',
  }
}

function applyDuration(start, minutes, workEnd) {
  return fromMinutes(Math.min(toMinutes(start) + minutes, workEnd * 60))
}

export function LessonModal({
  lesson,
  seed,
  teachers,
  lessons,
  students = [],
  attendance = [],
  weekKey,
  settings,
  onClose,
  onSave,
  onDelete,
  onAttendance,
}) {
  const isEdit = Boolean(lesson)
  const [tab, setTab] = useState('slot')
  const [form, setForm] = useState(() => emptyForm(seed, lesson, settings))
  const times = useMemo(() => {
    const generated = generateTimes(settings.timeStep, settings.workStart, settings.workEnd)
    return generated
  }, [settings.timeStep, settings.workStart, settings.workEnd])

  function timedList(...extra) {
    return [...new Set([...times, ...extra.filter(Boolean)])].sort(
      (a, b) => toMinutes(a) - toMinutes(b),
    )
  }
  const days = visibleDayList(settings)

  useEffect(() => {
    setForm(emptyForm(seed, lesson, settings))
    setTab('slot')
  }, [lesson, seed, settings])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const selectedTeachers = teachers.filter((item) => form.teacherIds.includes(item.id))
  const currentDuration = toMinutes(form.end) - toMinutes(form.start)
  const invalidRange = currentDuration <= 0

  const busyTeachers = selectedTeachers.filter((teacher) =>
    teacherBusy(lessons, { ...lesson, ...form, teacherId: teacher.id }),
  )
  const roomConflict = selectedTeachers.some((teacher) =>
    roomBusy(lessons, { ...lesson, ...form, teacherId: teacher.id }),
  )

  const startTimes = timedList(form.start).filter((time) => toMinutes(time) < settings.workEnd * 60)
  const endOptions = timedList(form.end).filter((time) => toMinutes(time) > toMinutes(form.start))

  function setField(key, value) {
    setForm((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'start') {
        const duration = toMinutes(prev.end) - toMinutes(prev.start)
        const mins = duration > 0 ? duration : settings.defaultDuration
        next.end = applyDuration(value, mins, settings.workEnd)
      }
      return next
    })
  }

  function setDuration(minutes) {
    setForm((prev) => ({
      ...prev,
      end: applyDuration(prev.start, Number(minutes) || settings.defaultDuration, settings.workEnd),
    }))
  }

  function toggleTeacher(id) {
    setForm((prev) => {
      if (isEdit) return { ...prev, teacherIds: [id] }
      const exists = prev.teacherIds.includes(id)
      return {
        ...prev,
        teacherIds: exists ? prev.teacherIds.filter((item) => item !== id) : [...prev.teacherIds, id],
      }
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (tab === 'attendance') return
    if (!form.teacherIds.length || invalidRange) return
    onSave({
      ...(lesson ?? {}),
      ...form,
      day: Number(form.day),
      subject: form.subject.trim(),
      group: form.group.trim(),
      room: form.room.trim(),
      notes: form.notes.trim(),
    })
  }

  return (
    <div className="overlay" onMouseDown={onClose}>
      <form className="modal" onMouseDown={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <header className="modal-head">
          <div>
            <p className="eyebrow">{isEdit ? 'Занятие' : 'Новый слот'}</p>
            <h2>{isEdit ? 'Изменить занятие' : 'Поставить занятие'}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <IconClose />
          </button>
        </header>

        {isEdit && (
          <div className="tabs">
            <button type="button" className={tab === 'slot' ? 'is-active' : ''} onClick={() => setTab('slot')}>
              Слот
            </button>
            <button type="button" className={tab === 'attendance' ? 'is-active' : ''} onClick={() => setTab('attendance')}>
              Явка
            </button>
          </div>
        )}

        {tab === 'attendance' && isEdit ? (
          <>
            <AttendancePanel
              lesson={lesson}
              students={students}
              attendance={attendance}
              weekKey={weekKey}
              onAttendance={onAttendance}
            />
            <footer className="modal-foot">
              <span />
              <button type="button" className="btn primary" onClick={onClose}>
                Готово
              </button>
            </footer>
          </>
        ) : (
          <>

        <fieldset className="teacher-pick">
          <legend>{isEdit ? 'Преподаватель' : 'Преподаватели'}</legend>
          <div className="teacher-checks">
            {teachers.map((item) => {
              const checked = form.teacherIds.includes(item.id)
              return (
                <label key={item.id} className={`check-chip ${checked ? 'is-on' : ''}`}>
                  <input
                    type={isEdit ? 'radio' : 'checkbox'}
                    name="teachers"
                    checked={checked}
                    onChange={() => toggleTeacher(item.id)}
                  />
                  <span className="dot" style={{ background: item.color }} />
                  {item.name}
                </label>
              )
            })}
          </div>
          {!isEdit && (
            <p className="hint">Отметьте одного или нескольких — на этот день у каждого появится своё занятие.</p>
          )}
        </fieldset>

        <div className="form-row">
          <label>
            День
            <select value={form.day} onChange={(e) => setField('day', Number(e.target.value))}>
              {days.map((day) => (
                <option key={day.id} value={day.id}>
                  {day.full}
                </option>
              ))}
            </select>
          </label>
          <label>
            Начало
            <select value={form.start} onChange={(e) => setField('start', e.target.value)}>
              {startTimes.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </label>
          <label>
            Конец
            <select value={form.end} onChange={(e) => setField('end', e.target.value)}>
              {endOptions.map((time) => (
                <option key={time} value={time}>
                  {time}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label>
          Длительность
          <div className="duration-row">
            {settings.durationPresets.map((mins) => (
              <button
                key={mins}
                type="button"
                className={`chip-btn ${currentDuration === mins ? 'is-on' : ''}`}
                onClick={() => setDuration(mins)}
              >
                {mins} мин
              </button>
            ))}
            <input
              className="duration-input"
              type="number"
              min={settings.timeStep}
              max={(settings.workEnd - settings.workStart) * 60}
              step={settings.timeStep}
              value={Math.max(currentDuration, 0)}
              onChange={(e) => setDuration(e.target.value)}
            />
          </div>
        </label>

        <p className="hint">
          {invalidRange ? 'Проверьте время' : durationLabel(form.start, form.end)}
          {selectedTeachers.length > 1
            ? ` · ${selectedTeachers.length} преподавателя`
            : selectedTeachers[0]
              ? ` · ${selectedTeachers[0].name}`
              : ''}
        </p>

        <label>
          Предмет
          <input
            value={form.subject}
            onChange={(e) => setField('subject', e.target.value)}
            placeholder={selectedTeachers[0]?.subjects || 'Математика'}
          />
        </label>

        <div className="form-row">
          <label>
            Группа
            <input
              value={form.group}
              onChange={(e) => setField('group', e.target.value)}
            placeholder="A-12 / 7 класс"
          />
        </label>
        <p className="hint">Группа должна совпадать с карточкой ученика, чтобы он мог отметиться.</p>
        <label>
          Кабинет
            <input
              value={form.room}
              onChange={(e) => setField('room', e.target.value)}
              placeholder="203"
            />
          </label>
        </div>

        <label>
          Комментарий
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setField('notes', e.target.value)}
            placeholder="Онлайн, пробный урок, замена…"
          />
        </label>

        {busyTeachers.length > 0 && (
          <p className="alert">
            Уже заняты в это время: {busyTeachers.map((item) => item.name).join(', ')}.
            Остальных всё равно можно записать.
          </p>
        )}
        {roomConflict && <p className="alert">Кабинет в это время уже занят.</p>}

        <footer className="modal-foot">
          {isEdit ? (
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                if (confirm('Убрать это занятие из расписания?')) onDelete(lesson.id)
              }}
            >
              Удалить
            </button>
          ) : (
            <span />
          )}
          <div className="modal-actions">
            <button type="button" className="btn ghost" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn primary" disabled={!form.teacherIds.length || invalidRange}>
              {isEdit ? 'Сохранить' : form.teacherIds.length > 1 ? `Записать ${form.teacherIds.length}` : 'Сохранить'}
            </button>
          </div>
        </footer>
          </>
        )}
      </form>
    </div>
  )
}
