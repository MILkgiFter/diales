export const DAYS = [
  { id: 0, short: 'Пн', full: 'Понедельник' },
  { id: 1, short: 'Вт', full: 'Вторник' },
  { id: 2, short: 'Ср', full: 'Среда' },
  { id: 3, short: 'Чт', full: 'Четверг' },
  { id: 4, short: 'Пт', full: 'Пятница' },
  { id: 5, short: 'Сб', full: 'Суббота' },
  { id: 6, short: 'Вс', full: 'Воскресенье' },
]

export const DEFAULT_SETTINGS = {
  workStart: 8,
  workEnd: 21,
  defaultDuration: 60,
  durationPresets: [30, 45, 60, 90],
  timeStep: 15,
  visibleDays: [0, 1, 2, 3, 4, 5, 6],
  hourHeight: 64,
  cardTitle: 'teacher',
  showTime: true,
  showTeacher: true,
  showSubject: true,
  showGroup: true,
  showRoom: true,
}

export const WORK_START = DEFAULT_SETTINGS.workStart
export const WORK_END = DEFAULT_SETTINGS.workEnd
export const HOUR_PX = DEFAULT_SETTINGS.hourHeight

export const TEACHER_COLORS = [
  '#1a3c32',
  '#3d5a80',
  '#8b3a3a',
  '#5c4d7a',
  '#2d6a4f',
  '#b5651d',
  '#4a6fa5',
  '#7a4e3a',
  '#2a6f6f',
  '#6b3d5a',
]

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function normalizeSettings(raw = {}) {
  const merged = { ...DEFAULT_SETTINGS, ...raw }
  const workStart = clamp(Math.round(Number(merged.workStart) || 8), 0, 22)
  const workEnd = clamp(Math.round(Number(merged.workEnd) || 21), workStart + 1, 24)
  const timeStep = [5, 10, 15, 30].includes(Number(merged.timeStep))
    ? Number(merged.timeStep)
    : 15
  const visibleDays = [
    ...new Set(
      (Array.isArray(merged.visibleDays) ? merged.visibleDays : DEFAULT_SETTINGS.visibleDays)
        .map(Number)
        .filter((day) => day >= 0 && day <= 6),
    ),
  ].sort((a, b) => a - b)
  const durationPresets = [
    ...new Set(
      (Array.isArray(merged.durationPresets)
        ? merged.durationPresets
        : DEFAULT_SETTINGS.durationPresets
      )
        .map(Number)
        .filter((mins) => mins >= 5 && mins <= 600),
    ),
  ].sort((a, b) => a - b)

  return {
    workStart,
    workEnd,
    defaultDuration: clamp(Math.round(Number(merged.defaultDuration) || 60), 5, 600),
    durationPresets: durationPresets.length ? durationPresets : [60],
    timeStep,
    visibleDays: visibleDays.length ? visibleDays : [0, 1, 2, 3, 4],
    hourHeight: clamp(Math.round(Number(merged.hourHeight) || 64), 40, 120),
    cardTitle: ['teacher', 'subject', 'group'].includes(merged.cardTitle)
      ? merged.cardTitle
      : 'teacher',
    showTime: merged.showTime !== false,
    showTeacher: merged.showTeacher !== false,
    showSubject: merged.showSubject !== false,
    showGroup: merged.showGroup !== false,
    showRoom: merged.showRoom !== false,
  }
}

export function uid() {
  return crypto.randomUUID()
}

export function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function padTime(value) {
  const [h, m] = String(value).split(':')
  return `${String(h).padStart(2, '0')}:${String(m ?? '00').padStart(2, '0')}`
}

export function toMinutes(time) {
  const [h, m] = padTime(time).split(':').map(Number)
  return h * 60 + m
}

export function fromMinutes(total) {
  const safe = Math.max(0, total)
  const h = Math.floor(safe / 60)
  const m = safe % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function addMinutes(time, minutes) {
  return fromMinutes(toMinutes(time) + minutes)
}

export function generateTimes(step = 15, workStart = WORK_START, workEnd = WORK_END) {
  const times = []
  for (let m = workStart * 60; m <= workEnd * 60; m += step) {
    times.push(fromMinutes(m))
  }
  return times
}

export function hourList(workStart = WORK_START, workEnd = WORK_END) {
  const start = Math.floor(workStart)
  const end = Math.ceil(workEnd)
  return Array.from({ length: Math.max(1, end - start) }, (_, i) => start + i)
}

export function hours() {
  return hourList()
}

export function visibleDayList(settings) {
  const ids = new Set(settings.visibleDays)
  return DAYS.filter((day) => ids.has(day.id))
}

export function timeOverlaps(a, b) {
  return toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end)
}

export function overlaps(a, b) {
  if (a.day !== b.day) return false
  if (a.id && b.id && a.id === b.id) return false
  return timeOverlaps(a, b)
}

export function packLessons(lessons) {
  const sorted = [...lessons].sort((a, b) => {
    const startDiff = toMinutes(a.start) - toMinutes(b.start)
    if (startDiff) return startDiff
    const endDiff = toMinutes(b.end) - toMinutes(a.end)
    if (endDiff) return endDiff
    return String(a.id).localeCompare(String(b.id))
  })

  const colById = new Map()
  const columnEnds = []

  for (const lesson of sorted) {
    const start = toMinutes(lesson.start)
    let col = columnEnds.findIndex((end) => end <= start)
    if (col === -1) {
      col = columnEnds.length
      columnEnds.push(0)
    }
    columnEnds[col] = toMinutes(lesson.end)
    colById.set(lesson.id, col)
  }

  return sorted.map((lesson) => {
    const overlapping = sorted.filter((other) => timeOverlaps(lesson, other))
    const total = Math.max(...overlapping.map((item) => colById.get(item.id))) + 1
    return {
      lesson,
      col: colById.get(lesson.id),
      total,
    }
  })
}

export function teacherBusy(lessons, lesson) {
  return lessons.some(
    (item) => item.teacherId === lesson.teacherId && overlaps(item, lesson),
  )
}

export function roomBusy(lessons, lesson) {
  if (!lesson.room?.trim()) return false
  return lessons.some(
    (item) =>
      item.room?.trim().toLowerCase() === lesson.room.trim().toLowerCase() &&
      overlaps(item, lesson),
  )
}

export function durationLabel(start, end) {
  const mins = toMinutes(end) - toMinutes(start)
  const h = Math.floor(mins / 60)
  const m = mins % 60
  if (h && m) return `${h} ч ${m} мин`
  if (h) return `${h} ч`
  return `${m} мин`
}

export function lessonCardText(lesson, teacher, settings) {
  const teacherName = teacher?.name || 'Преподаватель'
  const subject = lesson.subject || teacher?.subjects || 'Занятие'
  const group = lesson.group || 'Группа'
  const title =
    settings.cardTitle === 'subject'
      ? subject
      : settings.cardTitle === 'group'
        ? group
        : teacherName

  const meta = []
  if (settings.showTeacher && settings.cardTitle !== 'teacher' && teacherName) meta.push(teacherName)
  if (settings.showSubject && settings.cardTitle !== 'subject' && (lesson.subject || teacher?.subjects)) {
    meta.push(lesson.subject || teacher.subjects)
  }
  if (settings.showGroup && settings.cardTitle !== 'group' && lesson.group) meta.push(lesson.group)
  if (settings.showRoom && lesson.room) meta.push(`каб. ${lesson.room}`)

  return {
    time: `${lesson.start}–${lesson.end}`,
    title,
    meta: meta.join(' · '),
  }
}

export function currentWeekDates(offset = 0) {
  const now = new Date()
  const mondayIndex = (now.getDay() + 6) % 7
  const monday = new Date(now)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(now.getDate() - mondayIndex + offset * 7)
  return DAYS.map((_, i) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    return date
  })
}

export function formatDayDate(date) {
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
}

export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function weekKeyFromOffset(offset = 0) {
  const monday = currentWeekDates(offset)[0]
  const year = monday.getFullYear()
  const month = String(monday.getMonth() + 1).padStart(2, '0')
  const day = String(monday.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function sameGroup(a, b) {
  const left = (a ?? '').trim().toLowerCase()
  const right = (b ?? '').trim().toLowerCase()
  return Boolean(left) && left === right
}

export function uniqueGroups(...lists) {
  const groups = new Set()
  for (const list of lists) {
    for (const item of list) {
      const group = (item.group ?? '').trim()
      if (group) groups.add(group)
    }
  }
  return [...groups].sort((a, b) => a.localeCompare(b, 'ru'))
}

export function attendanceRecord(attendance, lessonId, studentId, weekKey) {
  return attendance.find(
    (item) =>
      item.lessonId === lessonId &&
      item.studentId === studentId &&
      item.weekKey === weekKey,
  )
}

export function lessonRoster(lesson, students, attendance, weekKey) {
  if (!lesson?.id) return []
  const byId = new Map()
  for (const student of students) {
    if (sameGroup(student.group, lesson.group)) byId.set(student.id, student)
  }
  for (const record of attendance) {
    if (record.lessonId !== lesson.id || record.weekKey !== weekKey) continue
    const student = students.find((item) => item.id === record.studentId)
    if (student) byId.set(student.id, student)
  }
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name, 'ru'))
}

export function attendanceStats(lesson, students, attendance, weekKey) {
  const roster = lessonRoster(lesson, students, attendance, weekKey)
  const stats = { total: roster.length, coming: 0, skip: 0, present: 0, absent: 0 }
  for (const student of roster) {
    const record = attendanceRecord(attendance, lesson.id, student.id, weekKey)
    if (record?.rsvp === 'coming') stats.coming += 1
    if (record?.rsvp === 'skip') stats.skip += 1
    if (record?.present === true) stats.present += 1
    if (record?.present === false) stats.absent += 1
  }
  return stats
}

export function lessonsForStudent(student, lessons, attendance, weekKey) {
  const fromGroup = lessons.filter((lesson) => sameGroup(lesson.group, student.group))
  const extraIds = new Set(
    attendance
      .filter((item) => item.studentId === student.id && item.weekKey === weekKey)
      .map((item) => item.lessonId),
  )
  const extra = lessons.filter((lesson) => extraIds.has(lesson.id))
  const byId = new Map()
  for (const lesson of [...fromGroup, ...extra]) byId.set(lesson.id, lesson)
  const result = [...byId.values()]
  if (!student.group?.trim() && extra.length === 0) return [...lessons]
  return result.sort((a, b) => a.day - b.day || toMinutes(a.start) - toMinutes(b.start))
}

export function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100
  const last = abs % 10
  if (abs > 10 && abs < 20) return many
  if (last > 1 && last < 5) return few
  if (last === 1) return one
  return many
}
