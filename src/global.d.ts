import type { Task, TaskCreateInput, TaskUpdateInput, Settings, NudgeConfig, AIResponse } from './types'

declare global {
  interface Window {
    api: {
      tasks: {
        getAll: () => Promise<Task[]>
        getById: (id: string) => Promise<Task | null>
        create: (task: TaskCreateInput) => Promise<Task>
        update: (task: TaskUpdateInput) => Promise<Task | null>
        delete: (id: string) => Promise<boolean>
      }
      settings: {
        get: () => Promise<Settings>
        update: (settings: Partial<Settings>) => Promise<Settings>
      }
      notification: {
        show: (title: string, body: string, sound?: boolean) => Promise<void>
        getNudgeConfig: (task: Task) => Promise<NudgeConfig>
      }
      ai: {
        query: (prompt: string, model?: string) => Promise<AIResponse | null>
        suggestPriority: (title: string, description: string, deadline?: string) => Promise<AIResponse | null>
        breakdownTask: (title: string, description: string) => Promise<AIResponse | null>
        generateReminder: (task: Task) => Promise<AIResponse | null>
        parseNaturalLanguage: (input: string) => Promise<{
          title: string
          deadline: string | null
          recurrence: 'daily' | 'weekly' | 'monthly' | null
          priority: 1 | 2 | 3 | 4 | 5 | null
        } | null>
      }
      window: {
        minimize: () => Promise<void>
        maximize: () => Promise<void>
        close: () => Promise<void>
      }
      on: (channel: string, callback: (...args: any[]) => void) => void
      off: (channel: string, callback: (...args: any[]) => void) => void
    }
  }
}

export {}
