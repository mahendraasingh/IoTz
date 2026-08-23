const STORAGE_KEY = "post-scheduler-posts";
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PLATFORMS = {
  instagram: "📸",
  twitter: "🐦",
  facebook: "📘",
  linkedin: "💼",
  blog: "📝",
};

const today = new Date();
let viewYear = today.getFullYear();
let viewMonth = today.getMonth();
let posts = loadPosts();
let editingId = null;
let draggedId = null;

const $ = (id) => document.getElementById(id);
const weekdaysEl = $("weekdays");
const gridEl = $("grid");
const monthLabel = $("monthLabel");
const backdrop = $("modalBackdrop");
const form = $("postForm");
const titleInput = $("titleInput");
const contentInput = $("contentInput");
const dateInput = $("dateInput");
const timeInput = $("timeInput");
const platformInput = $("platformInput");
const statusInput = $("statusInput");
const deleteBtn = $("deleteBtn");

function loadPosts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : seedSamplePosts();
  } catch {
    return seedSamplePosts();
  }
}

function savePosts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
}

function seedSamplePosts() {
  const y = today.getFullYear();
  const m = today.getMonth();
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  return [
    {
      id: uid(),
      title: "Product launch teaser",
      content: "Sneak peek at the new feature set.",
      date: iso(Math.min(5, 28)),
      time: "10:00",
      platform: "instagram",
      status: "scheduled",
    },
    {
      id: uid(),
      title: "Weekly thread",
      content: "Top 5 learnings from this week.",
      date: iso(Math.min(12, 28)),
      time: "18:30",
      platform: "twitter",
      status: "scheduled",
    },
    {
      id: uid(),
      title: "Case study article",
      content: "How a client cut onboarding time in half.",
      date: iso(Math.min(20, 28)),
      time: "09:00",
      platform: "linkedin",
      status: "draft",
    },
  ];
}

function uid() {
  return "p_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function isoDate(year, month, day) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function postsForDate(dateStr) {
  return posts
    .filter((p) => p.date === dateStr)
    .sort((a, b) => (a.time || "99:99").localeCompare(b.time || "99:99"));
}

function renderWeekdays() {
  weekdaysEl.innerHTML = WEEKDAYS.map((d) => `<div class="weekday">${d}</div>`).join("");
}

function render() {
  gridEl.innerHTML = "";
  const firstDay = new Date(viewYear, viewMonth, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const daysInPrev = new Date(viewYear, viewMonth, 0).getDate();
  const todayStr = isoDate(today.getFullYear(), today.getMonth(), today.getDate());

  monthLabel.textContent = firstDay.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  for (let i = 0; i < totalCells; i++) {
    const dayNum = i - startOffset + 1;
    let cellYear = viewYear;
    let cellMonth = viewMonth;
    let cellDay = dayNum;

    if (dayNum < 1) {
      cellMonth = viewMonth - 1;
      cellDay = daysInPrev + dayNum;
      if (cellMonth < 0) {
        cellMonth = 11;
        cellYear--;
      }
    } else if (dayNum > daysInMonth) {
      cellMonth = viewMonth + 1;
      cellDay = dayNum - daysInMonth;
      if (cellMonth > 11) {
        cellMonth = 0;
        cellYear++;
      }
    }

    const dateStr = isoDate(cellYear, cellMonth, cellDay);
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.dataset.date = dateStr;
    if (cellMonth !== viewMonth) cell.classList.add("other-month");
    if (dateStr === todayStr) cell.classList.add("today");

    const dayLabel = document.createElement("span");
    dayLabel.className = "day-number";
    dayLabel.textContent = cellDay;
    cell.appendChild(dayLabel);

    const chipsWrap = document.createElement("div");
    chipsWrap.className = "chips";
    const dayPosts = postsForDate(dateStr);
    const maxVisible = 3;

    dayPosts.slice(0, maxVisible).forEach((post) => {
      chipsWrap.appendChild(createChip(post));
    });

    if (dayPosts.length > maxVisible) {
      const more = document.createElement("span");
      more.className = "more-label";
      more.textContent = `+${dayPosts.length - maxVisible} more`;
      more.title = dayPosts
        .map((p) => `${p.time} — ${p.title}`)
        .join("\n");
      chipsWrap.appendChild(more);
    }

    cell.appendChild(chipsWrap);

    cell.addEventListener("click", (e) => {
      if (e.target.closest(".chip")) return;
      openModal(null, dateStr);
    });

    cell.addEventListener("dragover", (e) => {
      e.preventDefault();
      cell.classList.add("drag-over");
    });
    cell.addEventListener("dragleave", () => cell.classList.remove("drag-over"));
    cell.addEventListener("drop", (e) => {
      e.preventDefault();
      cell.classList.remove("drag-over");
      if (!draggedId) return;
      const post = posts.find((p) => p.id === draggedId);
      if (post && post.date !== dateStr) {
        post.date = dateStr;
        savePosts();
        render();
        updateStats();
      }
      draggedId = null;
    });

    gridEl.appendChild(cell);
  }

  updateStats();
}

function createChip(post) {
  const chip = document.createElement("button");
  chip.className = `chip platform-${post.platform} status-${post.status}`;
  chip.draggable = true;
  chip.title = `${post.title}\n${post.time} · ${post.status}`;

  const time = document.createElement("span");
  time.className = "chip-time";
  time.textContent = post.time;

  const title = document.createElement("span");
  title.className = "chip-title";
  title.textContent = `${PLATFORMS[post.platform] || ""} ${post.title}`;

  chip.appendChild(time);
  chip.appendChild(title);

  chip.addEventListener("click", (e) => {
    e.stopPropagation();
    openModal(post.id);
  });

  chip.addEventListener("dragstart", (e) => {
    draggedId = post.id;
    chip.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", post.id);
  });
  chip.addEventListener("dragend", () => {
    chip.classList.remove("dragging");
    draggedId = null;
  });

  return chip;
}

function updateStats() {
  const monthPrefix = `${viewYear}-${pad(viewMonth + 1)}`;
  const monthPosts = posts.filter((p) => p.date.startsWith(monthPrefix));
  $("statMonth").textContent = monthPosts.length;
  $("statPublished").textContent = monthPosts.filter((p) => p.status === "published").length;
  $("statDrafts").textContent = monthPosts.filter((p) => p.status === "draft").length;
}

function openModal(postId = null, dateStr = null) {
  editingId = postId;
  const post = postId ? posts.find((p) => p.id === postId) : null;

  if (post) {
    $("modalTitle").textContent = "Edit Post";
    titleInput.value = post.title;
    contentInput.value = post.content || "";
    dateInput.value = post.date;
    timeInput.value = post.time;
    platformInput.value = post.platform;
    statusInput.value = post.status;
    deleteBtn.hidden = false;
  } else {
    $("modalTitle").textContent = "New Post";
    form.reset();
    dateInput.value = dateStr || isoDate(today.getFullYear(), today.getMonth(), today.getDate());
    timeInput.value = "09:00";
    deleteBtn.hidden = true;
  }

  backdrop.hidden = false;
  titleInput.focus();
}

function closeModal() {
  backdrop.hidden = true;
  editingId = null;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = {
    title: titleInput.value.trim(),
    content: contentInput.value.trim(),
    date: dateInput.value,
    time: timeInput.value,
    platform: platformInput.value,
    status: statusInput.value,
  };
  if (!data.title || !data.date || !data.time) return;

  if (editingId) {
    const post = posts.find((p) => p.id === editingId);
    if (post) Object.assign(post, data);
  } else {
    posts.push({ id: uid(), ...data });
  }

  savePosts();

  const [y, m] = data.date.split("-").map(Number);
  if (y !== viewYear || m - 1 !== viewMonth) {
    viewYear = y;
    viewMonth = m - 1;
  }

  render();
  closeModal();
});

deleteBtn.addEventListener("click", () => {
  if (editingId) {
    posts = posts.filter((p) => p.id !== editingId);
    savePosts();
    render();
  }
  closeModal();
});

$("cancelBtn").addEventListener("click", closeModal);
$("modalClose").addEventListener("click", closeModal);
backdrop.addEventListener("click", (e) => {
  if (e.target === backdrop) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !backdrop.hidden) closeModal();
});

$("prevBtn").addEventListener("click", () => {
  viewMonth--;
  if (viewMonth < 0) {
    viewMonth = 11;
    viewYear--;
  }
  render();
});

$("nextBtn").addEventListener("click", () => {
  viewMonth++;
  if (viewMonth > 11) {
    viewMonth = 0;
    viewYear++;
  }
  render();
});

$("todayBtn").addEventListener("click", () => {
  viewYear = today.getFullYear();
  viewMonth = today.getMonth();
  render();
});

$("newPostBtn").addEventListener("click", () =>
  openModal(null, isoDate(viewYear, viewMonth, 15))
);

renderWeekdays();
if (!localStorage.getItem(STORAGE_KEY)) savePosts();
render();
