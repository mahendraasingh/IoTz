import { PLATFORMS } from '../utils/date.js'

export default function PostChip({ post, onEdit, onDragStart, onDragEnd, isDragging }) {
  return (
    <button
      type="button"
      draggable
      className={`chip platform-${post.platform} status-${post.status}${isDragging ? ' dragging' : ''}`}
      title={`${post.title}\n${post.time} · ${post.status}`}
      onClick={(e) => {
        e.stopPropagation()
        onEdit(post.id)
      }}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('text/plain', post.id)
        onDragStart(post.id)
      }}
      onDragEnd={onDragEnd}
    >
      <span className="chip-time">{post.time}</span>
      <span className="chip-title">
        {PLATFORMS[post.platform] || ''} {post.title}
      </span>
    </button>
  )
}
