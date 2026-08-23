import { useMemo, useState } from 'react'
import Toolbar from './components/Toolbar.jsx'
import CalendarGrid from './components/CalendarGrid.jsx'
import PostModal from './components/PostModal.jsx'
import { usePosts } from './hooks/usePosts.js'
import { isoDate, pad } from './utils/date.js'
import './App.css'

export default function App() {
  const { posts, addPost, updatePost, deletePost, movePostDate } = usePosts()

  const now = new Date()
  const [viewDate, setViewDate] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1))
  const [editingId, setEditingId] = useState(null)

  const viewYear = viewDate.getFullYear()
  const viewMonth = viewDate.getMonth()

  const stats = useMemo(() => {
    const prefix = `${viewYear}-${pad(viewMonth + 1)}`
    const monthPosts = posts.filter((p) => p.date.startsWith(prefix))
    return {
      total: monthPosts.length,
      published: monthPosts.filter((p) => p.status === 'published').length,
      drafts: monthPosts.filter((p) => p.status === 'draft').length,
    }
  }, [posts, viewYear, viewMonth])

  const shiftMonth = (delta) => setViewDate(new Date(viewYear, viewMonth + delta, 1))
  const goToToday = () => setViewDate(new Date(now.getFullYear(), now.getMonth(), 1))

  const openModal = (postId = null, dateStr = null) => {
    setEditingId({ id: postId, defaultDate: dateStr || isoDate(now.getFullYear(), now.getMonth(), now.getDate()) })
  }

  const closeModal = () => setEditingId(null)

  const handleSave = (data) => {
    if (editingId && editingId.id) {
      updatePost(editingId.id, data)
    } else {
      addPost(data)
    }
    const [y, m] = data.date.split('-').map(Number)
    if (y !== viewYear || m - 1 !== viewMonth) setViewDate(new Date(y, m - 1, 1))
    closeModal()
  }

  const handleDelete = (id) => {
    deletePost(id)
    closeModal()
  }

  const handleMove = (id, date) => {
    const post = posts.find((p) => p.id === id)
    if (post && post.date !== date) movePostDate(id, date)
  }

  const editingPost = editingId && editingId.id ? posts.find((p) => p.id === editingId.id) || null : null

  return (
    <div className="app">
      <Toolbar
        viewDate={viewDate}
        stats={stats}
        onPrev={() => shiftMonth(-1)}
        onNext={() => shiftMonth(1)}
        onToday={goToToday}
        onNewPost={() => openModal(null, isoDate(viewYear, viewMonth, 15))}
      />

      <CalendarGrid
        viewDate={viewDate}
        posts={posts}
        onDayClick={(date) => openModal(null, date)}
        onEditPost={(id) => openModal(id)}
        onMovePost={handleMove}
      />

      <div className="hint-bar">
        Click a day to create a post · Drag a post chip to another day to reschedule · Click a chip to edit
      </div>

      {editingId && (
        <PostModal
          post={editingPost}
          defaultDate={editingId.defaultDate}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={closeModal}
        />
      )}
    </div>
  )
}
