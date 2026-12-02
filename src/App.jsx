import { useEffect, useMemo, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'todos'

function TodoForm({ onAdd }) {
  const [text, setText] = useState('')
  function handleSubmit(event) {
    event.preventDefault()
    const value = text.trim()
    if (!value) return
    onAdd(value)
    setText('')
  }
  return <form className="todo-form" onSubmit={handleSubmit}><label className="sr-only" htmlFor="new-task">Новая задача</label><input id="new-task" value={text} onChange={(event) => setText(event.target.value)} placeholder="Например, подготовить отчёт…" /><button className="add-button" type="submit"><span>＋</span> Добавить</button></form>
}

function TodoFilters({ filter, onChange, counts }) {
  const options = [['all', 'Все'], ['active', 'Активные'], ['completed', 'Выполненные']]
  return <div className="filters" role="group" aria-label="Фильтр задач">{options.map(([key, label]) => <button key={key} className={`filter ${filter === key ? 'selected' : ''}`} aria-pressed={filter === key} onClick={() => onChange(key)}>{label}<span>{counts[key]}</span></button>)}</div>
}

function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(todo.text)
  function startEditing() {
    setDraft(todo.text)
    setIsEditing(true)
  }
  function finishEditing() {
    const value = draft.trim()
    if (value && value !== todo.text) onEdit(todo.id, value)
    setIsEditing(false)
  }
  function handleKeyDown(event) {
    if (event.key === 'Enter') finishEditing()
    if (event.key === 'Escape') { setDraft(todo.text); setIsEditing(false) }
  }
  return <li className={`todo-item ${todo.completed ? 'is-complete' : ''} ${isEditing ? 'is-editing' : ''}`}><label className="todo-check"><input type="checkbox" checked={todo.completed} onChange={() => onToggle(todo.id)} /><span className="custom-check" /></label>{isEditing ? <input className="todo-edit" value={draft} onChange={(event) => setDraft(event.target.value)} onBlur={finishEditing} onKeyDown={handleKeyDown} aria-label="Редактировать задачу" autoFocus onFocus={(event) => event.target.select()} /> : <span className="todo-text" onDoubleClick={startEditing} title="Дважды кликните, чтобы изменить">{todo.text}</span>}<button className="delete-button" onClick={() => onDelete(todo.id)} aria-label={`Удалить: ${todo.text}`} title="Удалить задачу">×</button></li>
}

function TodoList({ todos, onToggle, onDelete, onEdit, filter }) {
  if (!todos.length) return <div className="empty-state"><div className="empty-icon">✓</div><strong>{filter === 'all' ? 'Список пока пуст' : 'Задач не найдено'}</strong><p>{filter === 'all' ? 'Добавьте первую задачу, чтобы начать.' : 'В этом фильтре пока нет задач.'}</p></div>
  return <ul className="todo-list">{todos.map((todo) => <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} onEdit={onEdit} />)}</ul>
}

function readTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed.filter((item) => item && typeof item.text === 'string' && item.id != null).map((item) => ({ ...item, completed: Boolean(item.completed) })) : []
  } catch { return [] }
}

function App() {
  const [todos, setTodos] = useState(readTodos)
  const [filter, setFilter] = useState('all')
  useEffect(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)) } catch { /* storage may be unavailable */ } }, [todos])
  const counts = useMemo(() => ({ all: todos.length, active: todos.filter((todo) => !todo.completed).length, completed: todos.filter((todo) => todo.completed).length }), [todos])
  const filteredTodos = useMemo(() => todos.filter((todo) => filter === 'all' || (filter === 'active' ? !todo.completed : todo.completed)), [todos, filter])
  const addTodo = (text) => setTodos((current) => [...current, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, text, completed: false }])
  const toggleTodo = (id) => setTodos((current) => current.map((todo) => todo.id === id ? { ...todo, completed: !todo.completed } : todo))
  const deleteTodo = (id) => setTodos((current) => current.filter((todo) => todo.id !== id))
  const editTodo = (id, text) => setTodos((current) => current.map((todo) => todo.id === id ? { ...todo, text } : todo))
  const clearCompleted = () => setTodos((current) => current.filter((todo) => !todo.completed))
  return <main className="app-shell"><header className="topbar"><a className="brand" href="#"><span className="brand-mark">✓</span><span>дела<span className="brand-dot">.</span></span></a><span className="top-note">Планируй проще</span></header><section className="workspace"><div className="intro"><span className="eyebrow">ТВОЙ ПРОСТРАНСТВО ДЛЯ ИДЕЙ</span><h1>Дела под<br /><span>контролем.</span></h1><p>Небольшие шаги каждый день —<br />большие перемены со временем.</p></div><section className="todo-card" aria-label="Список задач"><div className="card-heading"><div><span className="section-label">МОЙ СПИСОК</span><h2>На сегодня <span className="sparkle">✳</span></h2></div><div className="task-total"><strong>{counts.active}</strong><span>осталось</span></div></div><TodoForm onAdd={addTodo} /><div className="list-toolbar"><TodoFilters filter={filter} onChange={setFilter} counts={counts} /><span className="list-count">{counts.all} {counts.all === 1 ? 'задача' : 'задач'}</span></div><TodoList todos={filteredTodos} onToggle={toggleTodo} onDelete={deleteTodo} onEdit={editTodo} filter={filter} />{counts.completed > 0 && <button className="clear-button" onClick={clearCompleted}>Удалить выполненные <span>({counts.completed})</span></button>}</section><footer className="footer"><span>ОДИН ДЕНЬ · ОДНА ЗАДАЧА · ОДИН ШАГ ВПЕРЁД</span><span>ДАННЫЕ СОХРАНЯЮТСЯ АВТОМАТИЧЕСКИ</span></footer></section></main>
}

export default App



