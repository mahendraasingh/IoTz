export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const PLATFORMS = {
  instagram: '📸',
  twitter: '🐦',
  facebook: '📘',
  linkedin: '💼',
  blog: '📝',
}

export const pad = (n) => String(n).padStart(2, '0')

export const isoDate = (year, month, day) => `${year}-${pad(month + 1)}-${pad(day)}`

export function buildCalendarGrid(viewYear, viewMonth) {
  const firstDay = new Date(viewYear, viewMonth, 1)
  const startOffset = firstDay.getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7

  const cells = []
  for (let i = 0; i < totalCells; i++) {
    const d = new Date(viewYear, viewMonth, i - startOffset + 1)
    cells.push({
      date: isoDate(d.getFullYear(), d.getMonth(), d.getDate()),
      day: d.getDate(),
      inMonth: d.getMonth() === viewMonth && d.getFullYear() === viewYear,
      isToday: d.toDateString() === new Date().toDateString(),
    })
  }
  return cells
}
