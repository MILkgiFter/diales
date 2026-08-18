import { useEffect, useState } from 'react'
import { IconClose } from './icons'
import { TEACHER_COLORS } from './utils'

const emptyForm = {
  name: '',
  subjects: '',
  phone: '',
  email: '',
  color: TEACHER_COLORS[0],
}

export function TeacherModal({ teacher, suggestedColor, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (teacher) {
      setForm({
        name: teacher.name,
        subjects: teacher.subjects ?? '',
        phone: teacher.phone ?? '',
        email: teacher.email ?? '',
        color: teacher.color,
      })
    } else {
      setForm({ ...emptyForm, color: suggestedColor })
    }
  }, [teacher, suggestedColor])

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const name = form.name.trim()
    if (!name) return
    onSave({
      ...(teacher ?? {}),
      name,
      subjects: form.subjects.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      color: form.color,
    })
  }

  return (
    <div className="overlay" onMouseDown={onClose}>
      <form className="modal" onMouseDown={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <header className="modal-head">
          <div>
            <p className="eyebrow">{teacher ? 'Карточка' : 'Новый сотрудник'}</p>
            <h2>{teacher ? 'Редактировать преподавателя' : 'Добавить преподавателя'}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть">
            <IconClose />
          </button>
        </header>

        <label>
          Фамилия и имя
          <input
            autoFocus
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="Иванова Анна"
            required
          />
        </label>

        <label>
          Предметы и специализация
          <input
            value={form.subjects}
            onChange={(e) => setField('subjects', e.target.value)}
            placeholder="Английский, IELTS"
          />
        </label>

        <div className="form-row">
          <label>
            Телефон
            <input
              value={form.phone}
              onChange={(e) => setField('phone', e.target.value)}
              placeholder="+7 900 000-00-00"
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setField('email', e.target.value)}
              placeholder="anna@diales.ru"
            />
          </label>
        </div>

        <fieldset className="color-field">
          <legend>Цвет в расписании</legend>
          <div className="color-row">
            {TEACHER_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                className={`swatch ${form.color === color ? 'is-active' : ''}`}
                style={{ background: color }}
                onClick={() => setField('color', color)}
                aria-label={color}
              />
            ))}
          </div>
        </fieldset>

        <footer className="modal-foot">
          {teacher ? (
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                if (confirm('Удалить преподавателя и все его занятия?')) onDelete(teacher.id)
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
            <button type="submit" className="btn primary">
              Сохранить
            </button>
          </div>
        </footer>
      </form>
    </div>
  )
}
