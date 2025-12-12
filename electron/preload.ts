import { contextBridge, ipcRenderer } from 'electron'
import type { Task, TaskCreateInput, TaskUpdateInput, Settings, NudgeConfig, AIResponse } from './types'

const api = {
  // Task operations
  tasks: {
    getAll: (): Promise<Task[]> => ipcRenderer.invoke('tasks:getAll'),
    getById: (id: string): Promise<Task | null> => ipcRenderer.invoke('tasks:getById', id),
    create: (task: TaskCreateInput): Promise<Task> => ipcRenderer.invoke('tasks:create', task),
    update: (task: TaskUpdateInput): Promise<Task | null> => ipcRenderer.invoke('tasks:update', task),
    delete: (id: string): Promise<boolean> => ipcRenderer.invoke('tasks:delete', id),
  },

  // Settings
  settings: {
    get: (): Promise<Settings> => ipcRenderer.invoke('settings:get'),
    update: (settings: Partial<Settings>): Promise<Settings> => ipcRenderer.invoke('settings:update', settings),
  },

  // Notifications
  notification: {
    show: (title: string, body: string, sound?: boolean): Promise<void> =>
      ipcRenderer.invoke('notification:show', { title, body, sound }),
    getNudgeConfig: (task: Task): Promise<NudgeConfig> =>
      ipcRenderer.invoke('notification:getNudgeConfig', task),
  },

  // AI
  ai: {
    query: (prompt: string, model?: string): Promise<AIResponse | null> =>
      ipcRenderer.invoke('ai:query', { prompt, model }),

    suggestPriority: async (title: string, description: string, deadline?: string): Promise<AIResponse | null> => {
      const prompt = `Analyze this task and suggest a priority level (1-5):
Task: ${title}
Description: ${description || 'No description'}
Deadline: ${deadline || 'No deadline'}

Consider: urgency, impact, effort required.
1 = minimal importance, 5 = critical/urgent
Respond with JSON: {"priority": N, "reasoning": "brief explanation"}`
      return ipcRenderer.invoke('ai:query', { prompt })
    },

    breakdownTask: async (title: string, description: string): Promise<AIResponse | null> => {
      const prompt = `Break down this task into 3-7 actionable subtasks:
Task: ${title}
Description: ${description || 'No additional context'}

Respond with JSON: {"subtasks": ["subtask 1", "subtask 2", ...]}`
      return ipcRenderer.invoke('ai:query', { prompt })
    },

    generateReminder: async (task: Task): Promise<AIResponse | null> => {
      const isOverdue = task.deadline && new Date(task.deadline) < new Date()
      const prompt = `Generate a brief, motivating reminder for this task:
Task: ${task.title}
Priority: ${task.priority}/5
Deadline: ${task.deadline || 'No deadline'}
Status: ${isOverdue ? 'OVERDUE' : 'due soon'}

Keep it under 100 characters. Be encouraging but urgent if overdue.
Respond with JSON: {"reminderMessage": "your message here"}`
      return ipcRenderer.invoke('ai:query', { prompt })
    },

    parseNaturalLanguage: async (input: string): Promise<any> => {
      const today = new Date().toISOString().split('T')[0]
      const prompt = `Parse this natural language task input and extract structured data:
Input: "${input}"
Today's date: ${today}

Extract:
- title: the main task description
- deadline: ISO date string if mentioned (tomorrow, next week, etc.), null if not
- recurrence: "daily", "weekly", "monthly", or null
- priority: 1-5 if urgency is implied, null if not

Respond with JSON: {"title": "...", "deadline": "YYYY-MM-DD" or null, "recurrence": "..." or null, "priority": N or null}`
      return ipcRenderer.invoke('ai:query', { prompt })
    }
  },

  // Window controls
  window: {
    minimize: (): Promise<void> => ipcRenderer.invoke('window:minimize'),
    maximize: (): Promise<void> => ipcRenderer.invoke('window:maximize'),
    close: (): Promise<void> => ipcRenderer.invoke('window:close'),
  },

  // Event listeners
  on: (channel: string, callback: (...args: any[]) => void) => {
    const validChannels = ['quick-add-task', 'show-today', 'task-reminder']
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, (_, ...args) => callback(...args))
    }
  },

  off: (channel: string, callback: (...args: any[]) => void) => {
    ipcRenderer.removeListener(channel, callback)
  }
}

contextBridge.exposeInMainWorld('api', api)

// Type declaration for the exposed API
declare global {
  interface Window {
    api: typeof api
  }
}
