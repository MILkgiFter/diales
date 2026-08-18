import { IconPhone, IconPlus } from './icons'
import { initials, plural } from './utils'

export function Teachers({ teachers, lessons, onAdd, onEdit }) {
  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Команда центра</p>
          <h1>Преподаватели</h1>
          <p className="lede">
            {teachers.length}{' '}
            {plural(teachers.length, 'преподаватель', 'преподавателя', 'преподавателей')} · карточка
            нужна, чтобы ставить занятия на сетке
          </p>
        </div>
        <button className="btn primary" onClick={onAdd}>
          <IconPlus />
          Добавить преподавателя
        </button>
      </header>

      {teachers.length === 0 ? (
        <div className="empty">
          <div className="empty-mark">+</div>
          <h2>Пока никого нет</h2>
          <p>Добавьте первого преподавателя — имя, предметы и цвет в расписании.</p>
          <button className="btn primary" onClick={onAdd}>
            <IconPlus />
            Добавить преподавателя
          </button>
        </div>
      ) : (
        <div className="teacher-grid">
          {teachers.map((teacher) => {
            const count = lessons.filter((item) => item.teacherId === teacher.id).length
            return (
              <button
                key={teacher.id}
                className="teacher-card"
                onClick={() => onEdit(teacher)}
                type="button"
              >
                <span className="teacher-accent" style={{ background: teacher.color }} />
                <div className="teacher-top">
                  <span className="avatar" style={{ background: teacher.color }}>
                    {initials(teacher.name)}
                  </span>
                  <span className="chip">{count} {plural(count, 'занятие', 'занятия', 'занятий')}</span>
                </div>
                <h3>{teacher.name}</h3>
                <p className="teacher-subjects">{teacher.subjects || 'Предметы не указаны'}</p>
                {teacher.phone && (
                  <p className="teacher-meta">
                    <IconPhone /> {teacher.phone}
                  </p>
                )}
                {teacher.email && <p className="teacher-meta">{teacher.email}</p>}
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
