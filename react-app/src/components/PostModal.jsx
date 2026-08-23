import { useEffect, useState } from 'react'

const EMPTY = { title: '', content: '', date: '', time: '09:00', platform: 'instagram', status: 'scheduled' }

function initialForm(post, defaultDate) {
  if (post) {
    return {
      title: post.title || '',
      content: post.content || '',
      date: post.date,
      time: post.time,
      platform: post.platform,
      status: post.status,
    }
  }
  return { ...EMPTY, date: defaultDate }
}

export default function PostModal({ post, defaultDate, onSave, onDelete, onClose }) {
  const [form, setForm] = useState(() => initialForm(post, defaultDate))
  const isEdit = Boolean(post)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.date || !form.time) return
    onSave({ ...form, title: form.title.trim(), content: form.content.trim() })
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <h3>{isEdit ? 'Edit Post' : 'New Post'}</h3>
          <button type="button" className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit}>
          <label>
            Title
            <input type="text" maxLength={60} required value={form.title} onChange={set('title')} placeholder="Post title" autoFocus />
          </label>
          <label>
            Content
            <textarea rows={3} maxLength={500} value={form.content} onChange={set('content')} placeholder="Write something..." />
          </label>
          <div className="form-row">
            <label>
              Date
              <input type="date" required value={form.date} onChange={set('date')} />
            </label>
            <label>
              Time
              <input type="time" required value={form.time} onChange={set('time')} />
            </label>
          </div>
          <label>
            Platform
            <select value={form.platform} onChange={set('platform')}>
              <option value="instagram">Instagram</option>
              <option value="twitter">Twitter / X</option>
              <option value="facebook">Facebook</option>
              <option value="linkedin">LinkedIn</option>
              <option value="blog">Blog</option>
            </select>
          </label>
          <label>
            Status
            <select value={form.status} onChange={set('status')}>
              <option value="scheduled">Scheduled</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
          <div className="modal-actions">
            {isEdit && (
              <button type="button" className="btn danger" onClick={() => onDelete(post.id)}>
                Delete
              </button>
            )}
            <div className="modal-actions-right">
              <button type="button" className="btn" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn primary">Save</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
