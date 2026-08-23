import { useMemo, useState } from 'react'
import { WEEKDAYS, buildCalendarGrid } from '../utils/date.js'
import PostChip from './PostChip.jsx'

const MAX_VISIBLE = 3

export default function CalendarGrid({ viewDate, posts, onDayClick, onEditPost, onMovePost }) {
  const viewYear = viewDate.getFullYear()
  const viewMonth = viewDate.getMonth()

  const cells = useMemo(() => buildCalendarGrid(viewYear, viewMonth), [viewYear, viewMonth])

  const postsByDate = useMemo(() => {
    const map = {}
    for (const p of posts) {
      ;(map[p.date] ||= []).push(p)
    }
    for (const key of Object.keys(map)) {
      map[key].sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))
    }
    return map
  }, [posts])

  const [draggedId, setDraggedId] = useState(null)
  const [dragOverDate, setDragOverDate] = useState(null)

  return (
    <div className="calendar">
      <div className="weekdays">
        {WEEKDAYS.map((d) => (
          <div key={d} className="weekday">{d}</div>
        ))}
      </div>
      <div className="grid">
        {cells.map((cell) => {
          const dayPosts = postsByDate[cell.date] || []
          const extra = dayPosts.length - MAX_VISIBLE
          const isOver = dragOverDate === cell.date

          return (
            <div
              key={cell.date}
              className={[
                'cell',
                cell.inMonth ? '' : 'other-month',
                cell.isToday ? 'today' : '',
                isOver ? 'drag-over' : '',
              ].filter(Boolean).join(' ')}
              onClick={() => onDayClick(cell.date)}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOverDate(cell.date)
              }}
              onDragLeave={() => setDragOverDate((cur) => (cur === cell.date ? null : cur))}
              onDrop={(e) => {
                e.preventDefault()
                setDragOverDate(null)
                const id = draggedId || e.dataTransfer.getData('text/plain')
                if (id) onMovePost(id, cell.date)
                setDraggedId(null)
              }}
            >
              <span className="day-number">{cell.day}</span>
              <div className="chips">
                {dayPosts.slice(0, MAX_VISIBLE).map((post) => (
                  <PostChip
                    key={post.id}
                    post={post}
                    isDragging={draggedId === post.id}
                    onEdit={onEditPost}
                    onDragStart={setDraggedId}
                    onDragEnd={() => setDraggedId(null)}
                  />
                ))}
                {extra > 0 && (
                  <span
                    className="more-label"
                    title={dayPosts.map((p) => `${p.time} — ${p.title}`).join('\n')}
                  >
                    +{extra} more
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
