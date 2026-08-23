export default function Toolbar({ viewDate, stats, onPrev, onNext, onToday, onNewPost }) {
  const label = viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })

  return (
    <header className="toolbar">
      <div className="brand">
        <span className="brand-icon">📅</span>
        <div>
          <h1>Post Scheduler</h1>
          <p className="tagline">Plan, schedule &amp; manage your posts</p>
        </div>
      </div>
      <div className="nav">
        <button type="button" className="icon-btn" title="Previous month" onClick={onPrev}>‹</button>
        <button type="button" className="btn" onClick={onToday}>Today</button>
        <button type="button" className="icon-btn" title="Next month" onClick={onNext}>›</button>
        <h2 className="month-label">{label}</h2>
      </div>
      <div className="toolbar-right">
        <div className="stats">
          <span className="stat"><span>{stats.total}</span> this month</span>
          <span className="stat published"><span>{stats.published}</span> published</span>
          <span className="stat draft"><span>{stats.drafts}</span> drafts</span>
        </div>
        <button type="button" className="btn primary" onClick={onNewPost}>+ New Post</button>
      </div>
    </header>
  )
}
