import Store from 'electron-store'
import { v4 as uuidv4 } from 'uuid'
import type { Task, TaskCreateInput, TaskUpdateInput, Settings, Priority } from './types'

interface StoreSchema {
  tasks: Task[]
  settings: Settings
}

const DEFAULT_SETTINGS: Settings = {
  autoStart: true,
  defaultView: 'daily',
  soundEnabled: true,
  ollamaModel: 'mistral',
  ollamaUrl: 'http://localhost:11434',
  notificationFrequencyMultiplier: 1,
}

let store: Store<StoreSchema>

export function initDatabase() {
  store = new Store<StoreSchema>({
    name: 'fisk-data',
    defaults: {
      tasks: [],
      settings: DEFAULT_SETTINGS,
    },
  })
}

export function getTasks(): Task[] {
  const tasks = store.get('tasks', [])
  // Sort by deadline ASC, priority DESC
  return tasks.sort((a, b) => {
    // Prioritize tasks with deadlines
    if (!a.deadline && b.deadline) return 1
    if (a.deadline && !b.deadline) return -1
    if (a.deadline && b.deadline) {
      const dateCompare = new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
      if (dateCompare !== 0) return dateCompare
    }
    // Then by priority descending
    return b.priority - a.priority
  })
}

export function getTaskById(id: string): Task | null {
  const tasks = store.get('tasks', [])
  return tasks.find(t => t.id === id) || null
}

export function getTasksByParent(parentId: string): Task[] {
  const tasks = store.get('tasks', [])
  return tasks.filter(t => t.parentId === parentId)
}

export function getTasksByStatus(status: string): Task[] {
  const tasks = store.get('tasks', [])
  return tasks.filter(t => t.status === status)
}

export function createTask(input: TaskCreateInput): Task {
  const tasks = store.get('tasks', [])

  const newTask: Task = {
    id: uuidv4(),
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
  store.set('tasks', tasks)

  return newTask
}

export function updateTask(input: TaskUpdateInput): Task | null {
  const tasks = store.get('tasks', [])
  const index = tasks.findIndex(t => t.id === input.id)

  if (index === -1) return null

  const existing = tasks[index]
  const updated: Task = { ...existing }

  if (input.title !== undefined) updated.title = input.title
  if (input.description !== undefined) updated.description = input.description
  if (input.priority !== undefined) updated.priority = input.priority
  if (input.deadline !== undefined) updated.deadline = input.deadline
  if (input.recurrence !== undefined) updated.recurrence = input.recurrence
  if (input.recurrenceConfig !== undefined) updated.recurrenceConfig = input.recurrenceConfig
  if (input.status !== undefined) {
    updated.status = input.status
    if (input.status === 'completed') {
      updated.completedAt = new Date().toISOString()
    }
  }
  if (input.snoozedUntil !== undefined) updated.snoozedUntil = input.snoozedUntil
  if (input.aiSuggestedPriority !== undefined) updated.aiSuggestedPriority = input.aiSuggestedPriority

  tasks[index] = updated
  store.set('tasks', tasks)

  return updated
}

export function deleteTask(id: string): boolean {
  const tasks = store.get('tasks', [])
  const filtered = tasks.filter(t => t.id !== id && t.parentId !== id)

  if (filtered.length === tasks.length) return false

  store.set('tasks', filtered)
  return true
}

export function getSettings(): Settings {
  return store.get('settings', DEFAULT_SETTINGS)
}

export function updateSettings(updates: Partial<Settings>): Settings {
  const current = store.get('settings', DEFAULT_SETTINGS)
  const updated = { ...current, ...updates }
  store.set('settings', updated)
  return updated
}

// Recurring task management
export function generateRecurringTaskInstance(task: Task): Task | null {
  if (!task.recurrence) return null

  const now = new Date()
  let nextDeadline: Date | null = null

  if (task.deadline) {
    const currentDeadline = new Date(task.deadline)

    switch (task.recurrence) {
      case 'daily':
        nextDeadline = new Date(currentDeadline)
        nextDeadline.setDate(nextDeadline.getDate() + 1)
        break
      case 'weekly':
        nextDeadline = new Date(currentDeadline)
        nextDeadline.setDate(nextDeadline.getDate() + 7)
        break
      case 'monthly':
        nextDeadline = new Date(currentDeadline)
        nextDeadline.setMonth(nextDeadline.getMonth() + 1)
        break
    }
  }

  if (nextDeadline && nextDeadline > now) {
    return createTask({
      title: task.title,
      description: task.description || undefined,
      priority: task.priority,
      deadline: nextDeadline.toISOString(),
      recurrence: task.recurrence,
      recurrenceConfig: task.recurrenceConfig || undefined,
    })
  }

  return null
}
