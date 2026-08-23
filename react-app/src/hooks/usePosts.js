import { useEffect, useState } from 'react'
import { isoDate } from '../utils/date.js'

const STORAGE_KEY = 'post-scheduler-posts-react'

const uid = () => 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

function seedSamplePosts() {
  const t = new Date()
  const y = t.getFullYear()
  const m = t.getMonth()
  return [
    { id: uid(), title: 'Product launch teaser', content: 'Sneak peek at the new feature set.', date: isoDate(y, m, 5), time: '10:00', platform: 'instagram', status: 'scheduled' },
    { id: uid(), title: 'Weekly thread', content: 'Top 5 learnings from this week.', date: isoDate(y, m, 12), time: '18:30', platform: 'twitter', status: 'scheduled' },
    { id: uid(), title: 'Case study article', content: 'How a client cut onboarding time in half.', date: isoDate(y, m, 20), time: '09:00', platform: 'linkedin', status: 'draft' },
  ]
}

function loadPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (Array.isArray(parsed)) return parsed
  } catch {
    return seedSamplePosts()
  }
  return seedSamplePosts()
}

export function usePosts() {
  const [posts, setPosts] = useState(loadPosts)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts))
  }, [posts])

  const addPost = (data) => setPosts((prev) => [...prev, { id: uid(), ...data }])

  const updatePost = (id, data) =>
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...data } : p)))

  const deletePost = (id) => setPosts((prev) => prev.filter((p) => p.id !== id))

  const movePostDate = (id, date) => updatePost(id, { date })

  return { posts, addPost, updatePost, deletePost, movePostDate }
}
