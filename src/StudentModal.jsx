import { useEffect, useState } from 'react'
import { IconClose } from './icons'

const emptyForm = {
  name: '',
  group: '',
  phone: '',
  notes: '',
}

export function StudentModal({ student, groups, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (student) {
      setForm({
        name: student.name,
        group: student.group ?? '',
        phone: student.phone ?? '',
        notes: student.notes ?? '',
      })
    } else {
      setForm(emptyForm)
    }
  }, [student])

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
      ...(student ?? {}),
      name,
      group: form.group.trim(),
      phone: form.phone.trim(),
      notes: form.notes.trim(),
    })
  }

  return (
    <div className="overlay" onMouseDown={onClose}>
      <form className="modal" onMouseDown={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <header className="modal-head">
          <div>
            <p className="eyebrow">{student ? 'Карточка' : 'Новый ученик'}</p>
            <h2>{student ? 'Редактировать ученика' : 'Добавить ученика'}</h2>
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
            placeholder="Петров Иван"
            required
          />
        </label>

        <label>
          Группа
          <input
            list="student-groups"
            value={form.group}
            onChange={(e) => setField('group', e.target.value)}
            placeholder="A-12 / 7 класс"
          />
          <datalist id="student-groups">
            {groups.map((group) => (
              <option key={group} value={group} />
            ))}
          </datalist>
        </label>
        <p className="hint">Та же группа, что в занятии — ученик сам появится в списке явки.</p>

        <label>
          Телефон
          <input
            value={form.phone}
            onChange={(e) => setField('phone', e.target.value)}
            placeholder="+7 900 000-00-00"
          />
        </label>

        <label>
          Комментарий
          <textarea
            rows={2}
            value={form.notes}
            onChange={(e) => setField('notes', e.target.value)}
            placeholder="Родитель, смена…"
          />
        </label>

        <footer className="modal-foot">
          {student ? (
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                if (confirm('Удалить ученика и его отметки?')) onDelete(student.id)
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
