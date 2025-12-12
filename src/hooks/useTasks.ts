import { useState, useEffect, useCallback } from 'react'
import type { Task, TaskCreateInput, TaskUpdateInput, DashboardData } from '../types'
import { isOverdue, isDueToday } from '../lib/utils'

const STORAGE_KEY = 'fisk-tasks'

// Check if running in Electron with API available
const hasElectronApi = () => typeof window !== 'undefined' && window.api !== undefined

// LocalStorage fallback for browser-only mode
const localStorageApi = {
  tasks: {
    getAll: (): Task[] => {
      try {
        const data = localStorage.getItem(STORAGE_KEY)
        console.log('[LocalStorage] Getting all tasks:', data)
        return data ? JSON.parse(data) : []
      } catch (error) {
        console.error('[LocalStorage] Error getting tasks:', error)
        return []
      }
    },
    create: (input: TaskCreateInput): Task => {
      const tasks = localStorageApi.tasks.getAll()
      const newTask: Task = {
        id: crypto.randomUUID(),
        title: input.title,
        description: input.description || null,
        priority: input.priority || 3,
        deadline: input.deadline || null,
        recurrence: input.recurrence || null,
        recurrenceConfig: input.recurrenceConfig || null,
        status: 'pending',
        parentId: input.parentId || null,
        createdAt: new Date().toISOString(),
        completedAt: null,
        snoozedUntil: null,
        aiSuggestedPriority: null,
      }
      tasks.push(newTask)
      const tasksJson = JSON.stringify(tasks)
      localStorage.setItem(STORAGE_KEY, tasksJson)
      console.log('[LocalStorage] Created task:', newTask, 'Total tasks:', tasks.length)
      console.log('[LocalStorage] Saved to localStorage:', tasksJson)
      return newTask
    },
    update: (input: TaskUpdateInput): Task | null => {
      const tasks = localStorageApi.tasks.getAll()
      const index = tasks.findIndex(t => t.id === input.id)
      if (index === -1) return null

      const updated = { ...tasks[index] }
      if (input.title !== undefined) updated.title = input.title
      if (input.description !== undefined) updated.description = input.description
      if (input.priority !== undefined) updated.priority = input.priority
      if (input.deadline !== undefined) updated.deadline = input.deadline
      if (input.recurrence !== undefined) updated.recurrence = input.recurrence
      if (input.status !== undefined) {
        updated.status = input.status
        if (input.status === 'completed') {
          updated.completedAt = new Date().toISOString()
        }
      }
      if (input.snoozedUntil !== undefined) updated.snoozedUntil = input.snoozedUntil

      tasks[index] = updated
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
      return updated
    },
    delete: (id: string): boolean => {
      const tasks = localStorageApi.tasks.getAll()
      const filtered = tasks.filter(t => t.id !== id && t.parentId !== id)
      if (filtered.length === tasks.length) return false
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
      return true
    }
  }
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true)
      let data: Task[]
      const hasApi = hasElectronApi()
      console.log('[useTasks] Has Electron API:', hasApi)
      if (hasApi) {
        console.log('[useTasks] Using Electron API')
        data = await window.api.tasks.getAll()
      } else {
        console.log('[useTasks] Using localStorage API')
        data = localStorageApi.tasks.getAll()
      }
      console.log('[useTasks] Fetched tasks:', data.length)
      setTasks(data)
      setError(null)
    } catch (err) {
      setError('Failed to fetch tasks')
      console.error('[useTasks] Error fetching tasks:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  const createTask = async (input: TaskCreateInput): Promise<Task | null> => {
    try {
      let task: Task
      if (hasElectronApi()) {
        task = await window.api.tasks.create(input)
      } else {
        task = localStorageApi.tasks.create(input)
      }
      setTasks(prev => [...prev, task])
      return task
    } catch (err) {
      setError('Failed to create task')
      console.error(err)
      return null
    }
  }

  const updateTask = async (input: TaskUpdateInput): Promise<Task | null> => {
    try {
      let updated: Task | null
      if (hasElectronApi()) {
        updated = await window.api.tasks.update(input)
      } else {
        updated = localStorageApi.tasks.update(input)
      }
      if (updated) {
        setTasks(prev => prev.map(t => t.id === updated!.id ? updated! : t))
      }
      return updated
    } catch (err) {
      setError('Failed to update task')
      console.error(err)
      return null
    }
  }

  const deleteTask = async (id: string): Promise<boolean> => {
    try {
      let success: boolean
      if (hasElectronApi()) {
        success = await window.api.tasks.delete(id)
      } else {
        success = localStorageApi.tasks.delete(id)
      }
      if (success) {
        setTasks(prev => prev.filter(t => t.id !== id))
      }
      return success
    } catch (err) {
      setError('Failed to delete task')
      console.error(err)
      return false
    }
  }

  const completeTask = async (id: string): Promise<Task | null> => {
    return updateTask({ id, status: 'completed' })
  }

  const snoozeTask = async (id: string, minutes: number): Promise<Task | null> => {
    const snoozedUntil = new Date(Date.now() + minutes * 60 * 1000).toISOString()
    return updateTask({ id, snoozedUntil })
  }

  return {
    tasks,
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    snoozeTask,
  }
}

export function useDashboardData(tasks: Task[]): DashboardData {
  const now = new Date()
  const activeTasks = tasks.filter(t => t.status !== 'completed')

  const overdue = activeTasks
    .filter(t => isOverdue(t.deadline))
    .sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority
      if (!a.deadline) return 1
      if (!b.deadline) return -1
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    })

  const dueToday = activeTasks
    .filter(t => isDueToday(t.deadline) && !isOverdue(t.deadline))
    .sort((a, b) => b.priority - a.priority)

  const recurring = activeTasks
    .filter(t => t.recurrence && !isOverdue(t.deadline) && !isDueToday(t.deadline))
    .sort((a, b) => b.priority - a.priority)

  const upcoming = activeTasks
    .filter(t => {
      if (!t.deadline || isOverdue(t.deadline) || isDueToday(t.deadline)) return false
      if (t.recurrence) return false
      const deadline = new Date(t.deadline)
      const daysUntil = (deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      return daysUntil <= 7
    })
    .sort((a, b) => {
      if (!a.deadline) return 1
      if (!b.deadline) return -1
      return new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    })

  return { overdue, dueToday, recurring, upcoming }
}
