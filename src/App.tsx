import { motion } from 'framer-motion'
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  Command,
  Crosshair,
  GripVertical,
  LayoutDashboard,
  Moon,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Search,
  Sparkles,
  Sun,
  Target,
  TimerReset,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react'
import {
  useEffect,
  lazy,
  useMemo,
  useRef,
  useState,
  Suspense,
  type CSSProperties,
  type DragEvent as ReactDragEvent,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  getLocalDateKey,
  useAppStore,
  type Activity,
} from './store'
import './App.css'

const ThreeAccent = lazy(() => import('./ThreeAccent'))
const WeeklyChart = lazy(() => import('./WeeklyChart'))
const INITIAL_NOW = new Date()
const INITIAL_DATE_KEY = getLocalDateKey(INITIAL_NOW)
const DAY_START = 0
const DAY_END = 24 * 60
const TIMELINE_HEIGHT = 960
const CATEGORIES = ['Deep Work', 'Meetings', 'Coding', 'Learning', 'Personal', 'Exercise', 'Breaks', 'Family']
const CATEGORY_COLORS: Record<string, string> = {
  'Deep Work': '#9b8cff',
  Meetings: '#71a7ff',
  Coding: '#48d5bc',
  Learning: '#efb95e',
  Personal: '#ec8db3',
  Exercise: '#8bd18a',
  Breaks: '#88a0b7',
  Family: '#e68e79',
}
type ViewMode = 'day' | 'week'
type LaneActivity = { activity: Activity; lane: number; laneCount: number }

const pad = (value: number) => String(value).padStart(2, '0')
const minutesToTime = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`
const timeToMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}
const prettyTime = (minutes: number) =>
  new Date(2000, 0, 1, Math.floor(minutes / 60), minutes % 60).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })
const durationLabel = (minutes: number) =>
  minutes >= 60
    ? `${Math.floor(minutes / 60)}h${minutes % 60 ? ` ${minutes % 60}m` : ''}`
    : `${minutes}m`
const startOfWeek = (date: Date) => {
  const monday = new Date(date)
  monday.setDate(date.getDate() - ((date.getDay() + 6) % 7))
  monday.setHours(0, 0, 0, 0)
  return monday
}

function assignLanes(activities: Activity[]): LaneActivity[] {
  const laneEnds: number[] = []
  const placed = [...activities]
    .sort((a, b) => a.start - b.start)
    .map((activity) => {
      let lane = laneEnds.findIndex((end) => end <= activity.start)
      if (lane === -1) lane = laneEnds.length
      laneEnds[lane] = activity.end
      return { activity, lane }
    })
  const laneCount = Math.max(1, laneEnds.length)
  return placed.map((item) => ({ ...item, laneCount }))
}

type ActivityModalProps = {
  activity: Activity | null
  selectedDate: string
  onClose: () => void
  onSave: (activity: Omit<Activity, 'id'>) => void
  onDelete: (id: string) => void
}

function ActivityModal({ activity, selectedDate, onClose, onSave, onDelete }: ActivityModalProps) {
  const [title, setTitle] = useState(activity?.title ?? '')
  const [category, setCategory] = useState(activity?.category ?? 'Deep Work')
  const [priority, setPriority] = useState<Activity['priority']>(activity?.priority ?? 'Medium')
  const [date, setDate] = useState(activity?.date ?? selectedDate)
  const [start, setStart] = useState(minutesToTime(activity?.start ?? 9 * 60))
  const [end, setEnd] = useState(minutesToTime(activity?.end ?? 10 * 60))
  const [description, setDescription] = useState(activity?.description ?? '')
  const [error, setError] = useState('')

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const startMinutes = timeToMinutes(start)
    const endMinutes = timeToMinutes(end)
    if (!title.trim()) {
      setError('Give this time block a name.')
      return
    }
    if (endMinutes <= startMinutes) {
      setError('The end time needs to be later than the start time.')
      return
    }
    onSave({
      title: title.trim(),
      category,
      priority,
      start: startMinutes,
      end: endMinutes,
      date,
      description: description.trim(),
      status: activity?.status ?? 'planned',
    })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <motion.section
        className="activity-modal"
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        aria-labelledby="activity-modal-title"
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">{activity ? 'EDIT TIME BLOCK' : 'MAKE SPACE FOR WHAT MATTERS'}</p>
            <h2 id="activity-modal-title">{activity ? 'Edit activity' : 'Plan a block'}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={18} /></button>
        </div>
        <form className="activity-form" onSubmit={submit}>
          <label className="field full-field">
            <span>Activity name</span>
            <input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What are you working on?" maxLength={70} />
          </label>
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Priority</span>
            <select value={priority} onChange={(event) => setPriority(event.target.value as Activity['priority'])}>
              <option>High</option><option>Medium</option><option>Low</option>
            </select>
          </label>
          <label className="field">
            <span>Date</span>
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
          </label>
          <div className="field time-fields">
            <label><span>Starts</span><input type="time" value={start} onChange={(event) => setStart(event.target.value)} required /></label>
            <span className="time-separator">to</span>
            <label><span>Ends</span><input type="time" value={end} onChange={(event) => setEnd(event.target.value)} required /></label>
          </div>
          <label className="field full-field">
            <span>Notes <small>Optional</small></span>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Add a little context or an intention for this time..." rows={3} maxLength={240} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions">
            {activity && (
              <button type="button" className="button danger-button" onClick={() => onDelete(activity.id)}>
                <Trash2 size={15} /> Delete
              </button>
            )}
            <button type="button" className="button quiet-button modal-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="button primary-button"><Check size={16} /> {activity ? 'Save changes' : 'Add to my day'}</button>
          </div>
        </form>
      </motion.section>
    </div>
  )
}

type FocusModalProps = {
  activity: Activity | undefined
  onClose: () => void
}

function FocusModal({ activity, onClose }: FocusModalProps) {
  const [duration, setDuration] = useState(25)
  const [remaining, setRemaining] = useState(25 * 60)
  const [running, setRunning] = useState(false)
  const finishAt = useRef<number | null>(null)

  useEffect(() => {
    if (!running) return
    const tick = () => {
      const next = Math.max(0, Math.ceil(((finishAt.current ?? Date.now()) - Date.now()) / 1000))
      setRemaining(next)
      if (next === 0) setRunning(false)
    }
    const timer = window.setInterval(tick, 250)
    return () => window.clearInterval(timer)
  }, [running])

  const toggleTimer = () => {
    if (running) {
      setRemaining(Math.max(0, Math.ceil(((finishAt.current ?? Date.now()) - Date.now()) / 1000)))
      setRunning(false)
      return
    }
    if (remaining === 0) setRemaining(duration * 60)
    finishAt.current = Date.now() + (remaining === 0 ? duration * 60 : remaining) * 1000
    setRunning(true)
  }

  const changeDuration = (next: number) => {
    setRunning(false)
    setDuration(next)
    setRemaining(next * 60)
    finishAt.current = null
  }

  const reset = () => {
    setRunning(false)
    setRemaining(duration * 60)
    finishAt.current = null
  }

  return (
    <div className="modal-backdrop focus-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <motion.section className="focus-modal" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} role="dialog" aria-modal="true" aria-labelledby="focus-title">
        <button className="icon-button focus-close" onClick={onClose} aria-label="Close focus mode"><X size={18} /></button>
        <div className="focus-orbit"><div className="focus-orbit-core"><Crosshair size={19} /></div><div className="focus-orbit-dot" /></div>
        <p className="eyebrow">FOCUS MODE</p>
        <h2 id="focus-title">{activity?.title ?? 'A little time for deep work'}</h2>
        <p className="focus-subtitle">One thing at a time. You’ve got this.</p>
        <div className="timer-readout" aria-live="polite">{pad(Math.floor(remaining / 60))}<span>:</span>{pad(remaining % 60)}</div>
        <div className="timer-presets" aria-label="Timer duration">
          {[25, 50, 90].map((minutes) => (
            <button key={minutes} className={duration === minutes ? 'preset active' : 'preset'} onClick={() => changeDuration(minutes)} disabled={running}>
              {minutes} min
            </button>
          ))}
        </div>
        <div className="focus-controls">
          <button className="button quiet-button" onClick={reset}><TimerReset size={16} /> Reset</button>
          <button className="button primary-button focus-start" onClick={toggleTimer}>{running ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}{running ? 'Pause' : remaining === 0 ? 'Start again' : 'Start focus'}</button>
        </div>
        {remaining === 0 && <p className="timer-finished">Lovely work. Take a short reset.</p>}
      </motion.section>
    </div>
  )
}

function App() {
  const activities = useAppStore((state) => state.activities)
  const theme = useAppStore((state) => state.theme)
  const addActivity = useAppStore((state) => state.addActivity)
  const updateActivity = useAppStore((state) => state.updateActivity)
  const deleteActivity = useAppStore((state) => state.deleteActivity)
  const toggleActivity = useAppStore((state) => state.toggleActivity)
  const setTheme = useAppStore((state) => state.setTheme)
  const [now, setNow] = useState(INITIAL_NOW)
  const [view, setView] = useState<ViewMode>('day')
  const [selectedDate, setSelectedDate] = useState(INITIAL_DATE_KEY)
  const [intervalMinutes, setIntervalMinutes] = useState(30)
  const [search, setSearch] = useState('')
  const [modalActivity, setModalActivity] = useState<Activity | null>(null)
  const [showActivityModal, setShowActivityModal] = useState(false)
  const [showFocus, setShowFocus] = useState(false)
  const [focusedActivity, setFocusedActivity] = useState<Activity | undefined>()
  const [draggedActivityId, setDraggedActivityId] = useState<string | null>(null)
  const [activeNav, setActiveNav] = useState('Overview')
  const searchRef = useRef<HTMLInputElement>(null)
  const timelineRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000)
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
      }
      if (event.key === 'Escape') {
        setShowActivityModal(false)
        setShowFocus(false)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('keydown', shortcut)
    }
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const resize = (event: PointerEvent) => {
      const current = resizeRef.current
      if (!current) return
      const activity = activities.find((item) => item.id === current.id)
      if (!activity) return
      const rawDelta = (event.clientY - current.startY) / (TIMELINE_HEIGHT / (DAY_END - DAY_START))
      const snappedDelta = Math.round(rawDelta / intervalMinutes) * intervalMinutes
      const minimumEnd = Math.min(DAY_END, activity.start + intervalMinutes)
      const end = Math.max(minimumEnd, Math.min(DAY_END, current.end + snappedDelta))
      updateActivity({ ...activity, end })
    }
    const finishResize = () => { resizeRef.current = null }
    window.addEventListener('pointermove', resize)
    window.addEventListener('pointerup', finishResize)
    return () => {
      window.removeEventListener('pointermove', resize)
      window.removeEventListener('pointerup', finishResize)
    }
  }, [activities, intervalMinutes, updateActivity])

  const todayKey = getLocalDateKey(now)
  const selectedIsToday = selectedDate === todayKey
  const dayActivities = useMemo(
    () =>
      activities
        .filter((activity) => activity.date === selectedDate)
        .filter((activity) => activity.title.toLowerCase().includes(search.toLowerCase()))
        .sort((a, b) => a.start - b.start),
    [activities, selectedDate, search],
  )
  const totalMinutes = dayActivities.reduce((sum, item) => sum + item.end - item.start, 0)
  const completedMinutes = dayActivities
    .filter((item) => item.status === 'completed')
    .reduce((sum, item) => sum + item.end - item.start, 0)
  const deepMinutes = dayActivities
    .filter((item) => item.category === 'Deep Work' || item.category === 'Coding')
    .reduce((sum, item) => sum + item.end - item.start, 0)
  const completionRate = totalMinutes ? Math.round((completedMinutes / totalMinutes) * 100) : 0
  const availableMinutes = Math.max(0, DAY_END - DAY_START - totalMinutes)
  const weekStart = startOfWeek(new Date(`${selectedDate}T12:00:00`))
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + index)
    return date
  })
  const laneActivities = assignLanes(dayActivities)
  const conflicts = dayActivities.filter((activity, index) =>
    dayActivities.some((other, otherIndex) =>
      index !== otherIndex && activity.start < other.end && activity.end > other.start,
    ),
  ).length
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const currentLineTop = ((currentMinutes - DAY_START) / (DAY_END - DAY_START)) * TIMELINE_HEIGHT
  const greeting = now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening'

  const moveWeek = (amount: number) => {
    const date = new Date(`${selectedDate}T12:00:00`)
    date.setDate(date.getDate() + amount * 7)
    setSelectedDate(getLocalDateKey(date))
  }

  const changeActivity = (activity: Omit<Activity, 'id'>) => {
    if (modalActivity) updateActivity({ ...activity, id: modalActivity.id })
    else addActivity(activity)
    setShowActivityModal(false)
    setModalActivity(null)
  }

  const editActivity = (activity: Activity) => {
    setModalActivity(activity)
    setShowActivityModal(true)
  }

  const newActivity = () => {
    setModalActivity(null)
    setShowActivityModal(true)
  }

  const removeActivity = (id: string) => {
    deleteActivity(id)
    setShowActivityModal(false)
    setModalActivity(null)
  }

  const openFocus = (activity?: Activity) => {
    setFocusedActivity(activity)
    setShowFocus(true)
  }

  const resizeRef = useRef<{ id: string; startY: number; end: number } | null>(null)
  const dropAtTime = (event: ReactDragEvent<HTMLDivElement>) => {
    event.preventDefault()
    const id = draggedActivityId
    setDraggedActivityId(null)
    if (!id || !timelineRef.current) return
    const activity = activities.find((item) => item.id === id)
    if (!activity) return
    const bounds = timelineRef.current.getBoundingClientRect()
    const relativeY = Math.max(0, Math.min(bounds.height, event.clientY - bounds.top))
    const rawMinutes = DAY_START + (relativeY / bounds.height) * (DAY_END - DAY_START)
    const snappedStart = Math.round(rawMinutes / intervalMinutes) * intervalMinutes
    const duration = activity.end - activity.start
    const start = Math.max(DAY_START, Math.min(DAY_END - duration, snappedStart))
    updateActivity({ ...activity, start, end: start + duration })
  }

  const selectedWeekLabel = `${weekStart.toLocaleDateString([], { month: 'short', day: 'numeric' })} – ${new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6).toLocaleDateString([], { month: 'short', day: 'numeric' })}`

  return (
    <div className="app-shell" data-theme={theme}>
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => event.preventDefault()}>
          <span className="brand-mark"><span /><span /><span /></span>
          <span className="brand-name">timebox<span>.</span></span>
          <span className="brand-edition">STUDIO</span>
        </a>
        <div className="workspace-picker">
          <div className="workspace-avatar">S</div>
          <div className="workspace-copy"><strong>Shakya’s space</strong><span>Personal workspace</span></div>
          <ChevronDown size={14} />
        </div>
        <p className="nav-caption">WORKSPACE</p>
        <nav className="main-nav" aria-label="Main navigation">
          <button className={activeNav === 'Overview' ? 'nav-item selected' : 'nav-item'} onClick={() => { setActiveNav('Overview'); setView('day') }}><LayoutDashboard size={17} /><span>Overview</span><span className="nav-key">⌘1</span></button>
          <button className={activeNav === 'Schedule' ? 'nav-item selected' : 'nav-item'} onClick={() => { setActiveNav('Schedule'); setView('day') }}><CalendarDays size={17} /><span>My schedule</span></button>
          <button className={activeNav === 'Insights' ? 'nav-item selected' : 'nav-item'} onClick={() => { setActiveNav('Insights'); document.getElementById('insights')?.scrollIntoView({ behavior: 'smooth' }) }}><TrendingUp size={17} /><span>Insights</span><span className="nav-dot" /></button>
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-quote">
          <div className="quote-icon"><Sparkles size={15} /></div>
          <p>“The key is not to prioritize what’s on your schedule, but to schedule your priorities.”</p>
          <span>— Stephen Covey</span>
        </div>
        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}<span>{theme === 'dark' ? 'Light appearance' : 'Dark appearance'}</span>
          </button>
          <button className="profile-button">
            <span className="profile-avatar">S</span><span className="profile-copy"><strong>Shakya</strong><small>Pro plan</small></span><MoreHorizontal size={17} />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{activeNav}</strong></div>
          <div className="topbar-tools">
            <label className="search-box">
              <Search size={16} />
              <input ref={searchRef} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search anything..." aria-label="Search activities" />
              <span className="search-shortcut"><Command size={10} /> K</span>
            </label>
            <button className="icon-button notification-button" aria-label="Notifications"><Bell size={17} /><span /></button>
            <button className="top-avatar" aria-label="Open profile">S</button>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div className="welcome-copy">
              <div className="date-line"><span className="live-indicator" />{now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}<span className="date-divider">·</span><span className="live-clock">{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span></div>
              <h1>{greeting}, Shakya<span className="wave">✳</span></h1>
              <p>Make today a little more intentional.</p>
            </div>
            <div className="welcome-actions">
              <button className="button quiet-button" onClick={() => openFocus()}><Target size={16} /> Focus mode</button>
              <button className="button primary-button" onClick={newActivity}><Plus size={16} /> Plan your day</button>
            </div>
          </section>

          <section className="stats-grid" aria-label="Daily overview">
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon violet"><Clock3 size={17} /></span><span className="stat-label">TIME ALLOCATED</span><button className="tiny-more" aria-label="Allocated time information"><MoreHorizontal size={17} /></button></div>
              <div className="stat-value">{durationLabel(totalMinutes)}<span className="stat-context">of {durationLabel(DAY_END - DAY_START)}</span></div>
              <div className="stat-progress"><span style={{ width: `${Math.min(100, (totalMinutes / (DAY_END - DAY_START)) * 100)}%` }} /></div>
              <div className="stat-foot"><span>{durationLabel(availableMinutes)} open space</span><span className="stat-foot-icon"><ArrowDownRight size={13} /></span></div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon mint"><CheckCircle2 size={17} /></span><span className="stat-label">TIME COMPLETED</span><span className="stat-trend"><TrendingUp size={12} /> TODAY</span></div>
              <div className="stat-value">{durationLabel(completedMinutes)}<span className="stat-context">in the bank</span></div>
              <div className="stat-progress mint-progress"><span style={{ width: `${completionRate}%` }} /></div>
              <div className="stat-foot"><span>{dayActivities.filter((item) => item.status === 'completed').length} blocks finished</span><span className="stat-foot-positive">Nice work</span></div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span className="stat-icon blue"><Crosshair size={17} /></span><span className="stat-label">FOCUS TIME</span><span className="stat-mini-chart">▂ ▄ ▃ ▆ ▅ ▇</span></div>
              <div className="stat-value">{durationLabel(deepMinutes)}<span className="stat-context">deep work</span></div>
              <div className="stat-progress blue-progress"><span style={{ width: `${Math.min(100, (deepMinutes / 360) * 100)}%` }} /></div>
              <div className="stat-foot"><span>Deep Work + Coding</span><button className="stat-link" onClick={() => openFocus()}>Start a session <ArrowRight size={12} /></button></div>
            </article>
            <article className="score-card">
              <div className="score-orb" aria-hidden="true"><div className="score-orb-glow" /><div className="score-canvas"><Suspense fallback={<div className="three-fallback" />}><ThreeAccent /></Suspense></div><span className="score-orb-ring" /></div>
              <div className="score-content"><div className="stat-top"><span className="stat-label">DAILY MOMENTUM</span><Sparkles size={15} className="score-sparkle" /></div><div className="score-value">{completionRate}<small>%</small></div><div className="score-caption">You’re building a good rhythm</div><div className="score-badge"><span /> ON TRACK</div></div>
            </article>
          </section>

          <section className="schedule-section" aria-labelledby="schedule-title">
            <div className="section-heading">
              <div><p className="eyebrow">YOUR PLAN, IN MOTION</p><h2 id="schedule-title">{selectedIsToday ? 'Today’s timeline' : `${new Date(`${selectedDate}T12:00:00`).toLocaleDateString([], { weekday: 'long' })}’s timeline`}</h2></div>
              <div className="schedule-controls">
                <div className="view-switch" role="group" aria-label="Timeline view">
                  <button className={view === 'day' ? 'view-option active' : 'view-option'} onClick={() => setView('day')}>Day</button>
                  <button className={view === 'week' ? 'view-option active' : 'view-option'} onClick={() => setView('week')}>Week</button>
                </div>
                <div className="interval-picker"><span>Intervals</span><select value={intervalMinutes} onChange={(event) => setIntervalMinutes(Number(event.target.value))} aria-label="Timeline interval"><option value={15}>15 min</option><option value={30}>30 min</option><option value={60}>60 min</option></select><ChevronDown size={12} /></div>
                <button className="button primary-button compact-add" onClick={newActivity}><Plus size={15} /><span>New block</span></button>
              </div>
            </div>

            {view === 'week' && (
              <div className="week-strip">
                <div className="week-strip-heading"><div><span className="week-label">YOUR WEEK</span><strong>{selectedWeekLabel}</strong></div><div className="week-arrows"><button className="icon-button" onClick={() => moveWeek(-1)} aria-label="Previous week"><ArrowLeft size={15} /></button><button className="icon-button" onClick={() => moveWeek(1)} aria-label="Next week"><ArrowRight size={15} /></button></div></div>
                <div className="week-days">{weekDays.map((date) => {
                  const key = getLocalDateKey(date)
                  const dayCount = activities.filter((item) => item.date === key).length
                  return <button key={key} className={`week-day ${selectedDate === key ? 'selected' : ''} ${key === todayKey ? 'is-today' : ''}`} onClick={() => setSelectedDate(key)}><span>{date.toLocaleDateString([], { weekday: 'short' })}</span><strong>{date.getDate()}</strong><small>{dayCount ? `${dayCount} ${dayCount === 1 ? 'block' : 'blocks'}` : 'Open day'}</small><i style={{ '--day-fill': `${Math.min(100, dayCount * 14)}%` } as CSSProperties} /></button>
                })}</div>
              </div>
            )}

            <div className="timeline-card">
              <div className="timeline-card-top">
                <div className="timeline-date"><div className="timeline-date-icon"><CalendarDays size={16} /></div><div><strong>{selectedIsToday ? 'Today' : new Date(`${selectedDate}T12:00:00`).toLocaleDateString([], { weekday: 'long' })}</strong><span>{new Date(`${selectedDate}T12:00:00`).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}</span></div><ChevronDown size={14} className="date-chevron" /></div>
                <div className="timeline-key"><span><i className="key-dot completed-dot" />Completed</span><span><i className="key-dot active-dot" />In progress</span><span><i className="key-dot upcoming-dot" />Upcoming</span>{conflicts > 0 && <span className="conflict-key"><span>!</span> {conflicts} conflicts</span>}</div>
              </div>
              <div className="timeline-scroll">
                <div className="timeline-body">
                  <div className="time-axis">{Array.from({ length: 25 }, (_, index) => {
                    const minutes = DAY_START + index * 60
                    return <div key={minutes} className="time-label" style={{ top: `${(index / 24) * TIMELINE_HEIGHT}px` }}><span>{prettyTime(minutes)}</span></div>
                  })}</div>
                  <div
                    className="timeline-track"
                    ref={timelineRef}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={dropAtTime}
                    style={{ height: TIMELINE_HEIGHT }}
                  >
                    {Array.from({ length: 25 }, (_, index) => <div key={index} className="timeline-gridline" style={{ top: `${(index / 24) * TIMELINE_HEIGHT}px` }} />)}
                    {selectedIsToday && currentMinutes >= DAY_START && currentMinutes <= DAY_END && <div className="current-time-line" style={{ top: `${currentLineTop}px` }}><span>{now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span><i /></div>}
                    {laneActivities.map(({ activity, lane, laneCount }) => {
                      const overlaps = dayActivities.some((other) => other.id !== activity.id && activity.start < other.end && activity.end > other.start)
                      const status = activity.status === 'completed' ? 'completed' : selectedIsToday && currentMinutes >= activity.start && currentMinutes < activity.end ? 'in-progress' : selectedIsToday && currentMinutes > activity.end ? 'missed' : 'upcoming'
                      const rawHeight = ((activity.end - activity.start) / (DAY_END - DAY_START)) * TIMELINE_HEIGHT
                      const style: CSSProperties = {
                        top: `${((activity.start - DAY_START) / (DAY_END - DAY_START)) * TIMELINE_HEIGHT}px`,
                        height: `${Math.max(24, rawHeight - 4)}px`,
                        left: `calc(${(lane / laneCount) * 100}% + 8px)`,
                        width: `calc(${100 / laneCount}% - 16px)`,
                        '--block-color': CATEGORY_COLORS[activity.category] ?? '#9b8cff',
                      } as CSSProperties
                      return <div
                        key={activity.id}
                        className={`activity-block ${rawHeight < 60 ? 'compact' : ''} ${status} ${overlaps ? 'has-conflict' : ''}`}
                        style={style}
                        draggable
                        onDragStart={() => setDraggedActivityId(activity.id)}
                        onDragEnd={() => setDraggedActivityId(null)}
                        role="group"
                        aria-label={`${activity.title}, ${prettyTime(activity.start)} to ${prettyTime(activity.end)}`}
                      >
                        <span className="block-color-bar" />
                        <button className="block-main" onClick={() => editActivity(activity)} aria-label={`Edit ${activity.title}`}>
                          <span className="block-copy"><span className="block-title">{activity.title}</span><span className="block-meta">{prettyTime(activity.start)} — {prettyTime(activity.end)}<span>·</span>{durationLabel(activity.end - activity.start)}</span></span>
                        </button>
                        <span className="block-actions">
                          <button
                            type="button"
                            className={`block-check ${activity.status === 'completed' ? 'is-checked' : ''}`}
                            onClick={(event) => { event.stopPropagation(); toggleActivity(activity.id) }}
                            aria-label={activity.status === 'completed' ? `Mark ${activity.title} as planned` : `Mark ${activity.title} complete`}
                            title={activity.status === 'completed' ? 'Mark as planned' : 'Mark complete'}
                          ><Check size={11} /></button>
                          {overlaps && <span className="block-conflict" title="Overlapping schedule">!</span>}
                          <span className="block-category">{activity.category}</span>
                          <GripVertical size={14} className="block-grip" />
                        </span>
                        <span
                          className="resize-handle"
                          onPointerDown={(event: ReactPointerEvent<HTMLSpanElement>) => {
                            event.preventDefault()
                            event.stopPropagation()
                            resizeRef.current = { id: activity.id, startY: event.clientY, end: activity.end }
                          }}
                          onClick={(event) => event.stopPropagation()}
                          title="Drag to resize this time block"
                        />
                      </div>
                    })}
                    {dayActivities.length === 0 && <div className="empty-timeline"><div><CalendarDays size={20} /><strong>{search ? 'Nothing matches that search' : 'A day with room to breathe'}</strong><span>{search ? 'Try another activity name.' : 'Add your first block and give your time a little shape.'}</span>{!search && <button className="button quiet-button" onClick={newActivity}><Plus size={14} /> Plan a block</button>}</div></div>}
                  </div>
                </div>
                <div className="drag-hint"><GripVertical size={13} /> Drag a block to move it · Select a block to edit or resize</div>
              </div>
            </div>
          </section>

          <section className="lower-grid" id="insights">
            <article className="insights-card">
              <div className="card-heading"><div><p className="eyebrow">A LITTLE PERSPECTIVE</p><h2>Your week, at a glance</h2></div><button className="range-button">This week <ChevronDown size={13} /></button></div>
              <div className="chart-legend"><span><i className="legend-planned" /> Planned</span><span><i className="legend-focused" /> Completed</span></div>
              <Suspense fallback={<div className="chart-wrap chart-loading" aria-label="Loading weekly analytics" />}>
                <WeeklyChart />
              </Suspense>
              <div className="insights-footer"><span><span className="insights-trend"><TrendingUp size={13} /> 12%</span> more focus time than last week</span><span className="chart-footnote">Across 7 days</span></div>
            </article>
            <article className="intent-card">
              <div className="intent-top"><span className="intent-icon"><Sparkles size={16} /></span><span className="eyebrow">A GENTLE NUDGE</span><button className="tiny-more" aria-label="More insights"><MoreHorizontal size={17} /></button></div>
              <div className="intent-art"><div className="intent-aura" /><div className="intent-shape" /><span className="intent-star star-one">✦</span><span className="intent-star star-two">✧</span></div>
              <h2>Make room for<br /><em>your best work.</em></h2>
              <p>You’ve set aside <strong>{durationLabel(deepMinutes)}</strong> for focused work today. Protect that time — it’s where your best ideas happen.</p>
              <button className="intent-link" onClick={() => openFocus(dayActivities.find((item) => item.category === 'Deep Work' || item.category === 'Coding'))}>Start a focus session <ArrowRight size={14} /></button>
            </article>
          </section>

          <footer className="page-footer"><span>Made for more intentional days <span className="footer-heart">✳</span></span><span><button onClick={() => window.alert('Your time blocks stay in this browser. You can export your data from Settings in a future release.')}>Your data, your time</button><CircleHelp size={13} /></span></footer>
        </div>
      </main>

      {showActivityModal && <ActivityModal activity={modalActivity} selectedDate={selectedDate} onClose={() => setShowActivityModal(false)} onSave={changeActivity} onDelete={removeActivity} />}
      {showFocus && <FocusModal activity={focusedActivity} onClose={() => setShowFocus(false)} />}
    </div>
  )
}

export default App
