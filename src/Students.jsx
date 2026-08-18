import { IconPhone, IconPlus } from './icons'
import { initials, plural } from './utils'

export function Students({ students, onAdd, onEdit, onCheckIn }) {
  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Состав групп</p>
          <h1>Ученики</h1>
          <p className="lede">
            {students.length} {plural(students.length, 'ученик', 'ученика', 'учеников')}. Укажите
            группу — тогда они смогут отметиться на своё занятие.
          </p>
        </div>
        <div className="head-actions">
          <button className="btn ghost" onClick={onCheckIn}>
            Я приду
          </button>
          <button className="btn primary" onClick={onAdd}>
            <IconPlus />
            Добавить ученика
          </button>
        </div>
      </header>

      {students.length === 0 ? (
        <div className="empty">
          <div className="empty-mark">У</div>
          <h2>Пока нет учеников</h2>
          <p>Добавьте учеников и проставьте им группы, как в расписании.</p>
          <button className="btn primary" onClick={onAdd}>
            <IconPlus />
            Добавить ученика
          </button>
        </div>
      ) : (
        <div className="teacher-grid">
          {students.map((student) => (
            <button
              key={student.id}
              className="teacher-card"
              type="button"
              onClick={() => onEdit(student)}
            >
              <span className="teacher-accent" style={{ background: '#3d5a80' }} />
              <div className="teacher-top">
                <span className="avatar" style={{ background: '#3d5a80' }}>
                  {initials(student.name)}
                </span>
                <span className="chip">{student.group || 'без группы'}</span>
              </div>
              <h3>{student.name}</h3>
              {student.phone && (
                <p className="teacher-meta">
                  <IconPhone /> {student.phone}
                </p>
              )}
              {student.notes && <p className="teacher-subjects">{student.notes}</p>}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
