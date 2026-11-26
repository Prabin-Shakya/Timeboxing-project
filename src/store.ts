import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Activity = {
  id: string
  title: string
  category: string
  priority: 'High' | 'Medium' | 'Low'
  start: number
  end: number
  date: string
  description: string
  status: 'planned' | 'completed'
}

export type Theme = 'dark' | 'light'

const dateKey = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const today = dateKey(new Date())

const demoActivities: Activity[] = [
  {
    id: 'demo-1',
    title: 'Morning pages & coffee',
    category: 'Personal',
    priority: 'Low',
    start: 420,
    end: 465,
    date: today,
    description: 'A slow start to the day. Journal, coffee, and a little headspace.',
    status: 'completed',
  },
  {
    id: 'demo-2',
    title: 'Quarterly product strategy',
    category: 'Deep Work',
    priority: 'High',
    start: 510,
    end: 630,
    date: today,
    description: 'Shape the next quarter and document the product bets.',
    status: 'planned',
  },
  {
    id: 'demo-3',
    title: 'Design sync',
    category: 'Meetings',
    priority: 'Medium',
    start: 660,
    end: 705,
    date: today,
    description: 'Review the latest flows with the design team.',
    status: 'planned',
  },
  {
    id: 'demo-4',
    title: 'Build focus — dashboard',
    category: 'Coding',
    priority: 'High',
    start: 750,
    end: 870,
    date: today,
    description: 'Ship the first version of the new dashboard.',
    status: 'planned',
  },
  {
    id: 'demo-5',
    title: 'Walk + reset',
    category: 'Breaks',
    priority: 'Low',
    start: 900,
    end: 930,
    date: today,
    description: 'Get outside and reset before the afternoon.',
    status: 'planned',
  },
  {
    id: 'demo-6',
    title: 'Read: Shape Up',
    category: 'Learning',
    priority: 'Medium',
    start: 990,
    end: 1050,
    date: today,
    description: 'A focused hour with the book and some notes.',
    status: 'planned',
  },
]

type AppState = {
  activities: Activity[]
  theme: Theme
  addActivity: (activity: Omit<Activity, 'id'>) => void
  updateActivity: (activity: Activity) => void
  deleteActivity: (id: string) => void
  toggleActivity: (id: string) => void
  setTheme: (theme: Theme) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activities: demoActivities,
      theme: 'dark',
      addActivity: (activity) =>
        set((state) => ({
          activities: [...state.activities, { ...activity, id: crypto.randomUUID() }],
        })),
      updateActivity: (activity) =>
        set((state) => ({
          activities: state.activities.map((item) =>
            item.id === activity.id ? activity : item,
          ),
        })),
      deleteActivity: (id) =>
        set((state) => ({
          activities: state.activities.filter((item) => item.id !== id),
        })),
      toggleActivity: (id) =>
        set((state) => ({
          activities: state.activities.map((item) =>
            item.id === id
              ? { ...item, status: item.status === 'completed' ? 'planned' : 'completed' }
              : item,
          ),
        })),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'timebox-studio-v1',
      partialize: (state) => ({ activities: state.activities, theme: state.theme }),
    },
  ),
)

export const getLocalDateKey = dateKey
