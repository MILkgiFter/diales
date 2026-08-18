import { useState } from 'react'
import {
  DAYS,
  DEFAULT_SETTINGS,
  fromMinutes,
  lessonCardText,
} from './utils'

const HOUR_OPTIONS = Array.from({ length: 25 }, (_, hour) => hour)

export function Settings({ settings, onChange }) {
  const [presetDraft, setPresetDraft] = useState('')
  const preview = lessonCardText(
    {
      start: fromMinutes(settings.workStart * 60 + 60),
      end: fromMinutes(settings.workStart * 60 + 60 + settings.defaultDuration),
      subject: 'Английский',
      group: 'A-12',
      room: '203',
    },
    { name: 'Иванова Анна', subjects: 'Английский' },
    settings,
  )

  function set(patch) {
    onChange(patch)
  }

  function toggleDay(id) {
    const has = settings.visibleDays.includes(id)
    const visibleDays = has
      ? settings.visibleDays.filter((day) => day !== id)
      : [...settings.visibleDays, id]
    set({ visibleDays })
  }

  function addPreset(event) {
    event.preventDefault()
    const mins = Number(presetDraft)
    if (!mins || mins < 5) return
    set({ durationPresets: [...settings.durationPresets, mins] })
    setPresetDraft('')
  }

  return (
    <section className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">Под себя</p>
          <h1>Настройки</h1>
          <p className="lede">
            Длительность занятий, рабочие часы и то, как карточки выглядят в календаре. Меняется сразу.
          </p>
        </div>
        <button className="btn ghost" onClick={() => onChange(DEFAULT_SETTINGS)}>
          Сбросить
        </button>
      </header>

      <div className="settings-grid">
        <article className="settings-card">
          <h2>Длительность занятий</h2>
          <p className="hint">Это значение подставляется, когда вы кликаете по часу в сетке.</p>

          <label>
            Длительность по умолчанию
            <div className="duration-row">
              {settings.durationPresets.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  className={`chip-btn ${settings.defaultDuration === mins ? 'is-on' : ''}`}
                  onClick={() => set({ defaultDuration: mins })}
                >
                  {mins} мин
                </button>
              ))}
            </div>
          </label>

          <label>
            Своё значение, мин
            <input
              type="number"
              min="5"
              max="600"
              step="5"
              value={settings.defaultDuration}
              onChange={(e) => set({ defaultDuration: Number(e.target.value) })}
            />
          </label>

          <label>
            Шаг времени в списках
            <select
              value={settings.timeStep}
              onChange={(e) => set({ timeStep: Number(e.target.value) })}
            >
              <option value={5}>5 минут</option>
              <option value={10}>10 минут</option>
              <option value={15}>15 минут</option>
              <option value={30}>30 минут</option>
            </select>
          </label>

          <form className="preset-add" onSubmit={addPreset}>
            <label>
              Быстрые кнопки длительности
              <div className="duration-row">
                {settings.durationPresets.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    className="chip-btn"
                    onClick={() =>
                      set({
                        durationPresets: settings.durationPresets.filter((item) => item !== mins),
                      })
                    }
                    title="Убрать кнопку"
                  >
                    {mins} мин ×
                  </button>
                ))}
              </div>
            </label>
            <div className="preset-input">
              <input
                type="number"
                min="5"
                max="600"
                placeholder="40"
                value={presetDraft}
                onChange={(e) => setPresetDraft(e.target.value)}
              />
              <button className="btn ghost" type="submit">
                Добавить
              </button>
            </div>
          </form>
        </article>

        <article className="settings-card">
          <h2>Сетка календаря</h2>
          <p className="hint">Какие часы и дни показывать в расписании.</p>

          <div className="form-row">
            <label>
              Начало дня
              <select
                value={settings.workStart}
                onChange={(e) => set({ workStart: Number(e.target.value) })}
              >
                {HOUR_OPTIONS.slice(0, 23).map((hour) => (
                  <option key={hour} value={hour}>
                    {String(hour).padStart(2, '0')}:00
                  </option>
                ))}
              </select>
            </label>
            <label>
              Конец дня
              <select
                value={settings.workEnd}
                onChange={(e) => set({ workEnd: Number(e.target.value) })}
              >
                {HOUR_OPTIONS.slice(settings.workStart + 1).map((hour) => (
                  <option key={hour} value={hour}>
                    {String(hour).padStart(2, '0')}:00
                  </option>
                ))}
              </select>
            </label>
          </div>

          <fieldset className="teacher-pick">
            <legend>Дни в сетке</legend>
            <div className="teacher-checks">
              {DAYS.map((day) => (
                <label
                  key={day.id}
                  className={`check-chip ${settings.visibleDays.includes(day.id) ? 'is-on' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={settings.visibleDays.includes(day.id)}
                    onChange={() => toggleDay(day.id)}
                  />
                  {day.short}
                </label>
              ))}
            </div>
          </fieldset>

          <label>
            Высота часа: {settings.hourHeight} px
            <input
              type="range"
              min="40"
              max="120"
              step="4"
              value={settings.hourHeight}
              onChange={(e) => set({ hourHeight: Number(e.target.value) })}
            />
            <span className="range-labels">
              <span>Плотнее</span>
              <span>Просторнее</span>
            </span>
          </label>
        </article>

        <article className="settings-card">
          <h2>Карточки в календаре</h2>
          <p className="hint">Что писать крупно и какие детали оставлять.</p>

          <label>
            Главная строка
            <select
              value={settings.cardTitle}
              onChange={(e) => set({ cardTitle: e.target.value })}
            >
              <option value="teacher">Имя преподавателя</option>
              <option value="subject">Предмет</option>
              <option value="group">Группа</option>
            </select>
          </label>

          <div className="toggle-list">
            {[
              ['showTime', 'Время'],
              ['showTeacher', 'Преподаватель'],
              ['showSubject', 'Предмет'],
              ['showGroup', 'Группа'],
              ['showRoom', 'Кабинет'],
            ].map(([key, label]) => (
              <label key={key} className="toggle">
                <input
                  type="checkbox"
                  checked={settings[key]}
                  onChange={(e) => set({ [key]: e.target.checked })}
                />
                {label}
              </label>
            ))}
          </div>

          <div className="card-preview">
            <span>Так будет выглядеть занятие</span>
            <div className="lesson preview-lesson">
              {settings.showTime && <span className="lesson-time">{preview.time}</span>}
              <span className="lesson-title">{preview.title}</span>
              {preview.meta && <span className="lesson-meta">{preview.meta}</span>}
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}
