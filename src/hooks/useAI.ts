import { useState, useCallback } from 'react'
import type { Task, Priority } from '../types'

// Check if running in Electron with API available
const hasElectronApi = () => typeof window !== 'undefined' && window.api !== undefined

// Simple browser fallback - just returns the input as title
const browserFallback = {
  parseNaturalLanguage: (input: string) => {
    // Simple parsing for common patterns
    const lower = input.toLowerCase()
    let deadline: string | null = null
    let recurrence: 'daily' | 'weekly' | 'monthly' | null = null
    let priority: Priority | null = null

    // Check for "tomorrow"
    if (lower.includes('tomorrow')) {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      tomorrow.setHours(17, 0, 0, 0)
      deadline = tomorrow.toISOString()
    }

    // Check for recurrence keywords
    if (lower.includes('every day') || lower.includes('daily')) {
      recurrence = 'daily'
    } else if (lower.includes('every week') || lower.includes('weekly')) {
      recurrence = 'weekly'
    } else if (lower.includes('every month') || lower.includes('monthly')) {
      recurrence = 'monthly'
    }

    // Check for urgency keywords
    if (lower.includes('urgent') || lower.includes('asap') || lower.includes('critical')) {
      priority = 5
    } else if (lower.includes('important')) {
      priority = 4
    }

    // Clean up title
    let title = input
      .replace(/\btomorrow\b/gi, '')
      .replace(/\bevery day\b/gi, '')
      .replace(/\bdaily\b/gi, '')
      .replace(/\bevery week\b/gi, '')
      .replace(/\bweekly\b/gi, '')
      .replace(/\bevery month\b/gi, '')
      .replace(/\bmonthly\b/gi, '')
      .replace(/\burgent\b/gi, '')
      .replace(/\basap\b/gi, '')
      .replace(/\bcritical\b/gi, '')
      .replace(/\bimportant\b/gi, '')
      .trim()

    return { title: title || input, deadline, recurrence, priority }
  }
}

export function useAI() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const suggestPriority = useCallback(async (
    title: string,
    description: string,
    deadline?: string
  ): Promise<{ priority: Priority; reasoning: string } | null> => {
    if (!hasElectronApi()) {
      // Browser fallback - return medium priority
      return { priority: 3, reasoning: 'Default priority (AI unavailable in browser mode)' }
    }

    try {
      setLoading(true)
      setError(null)
      const result = await window.api.ai.suggestPriority(title, description, deadline)
      if (result && result.priority) {
        return {
          priority: result.priority as Priority,
          reasoning: result.reasoning || ''
        }
      }
      return null
    } catch (err) {
      setError('AI suggestion failed')
      console.error(err)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const breakdownTask = useCallback(async (
    title: string,
    description: string
  ): Promise<string[] | null> => {
    if (!hasElectronApi()) {
      // Browser fallback - return simple breakdown
      return [`Plan: ${title}`, `Execute: ${title}`, `Review: ${title}`]
    }

    try {
      setLoading(true)
      setError(null)
      const result = await window.api.ai.breakdownTask(title, description)
      if (result && result.subtasks) {
        return result.subtasks
      }
      return null
    } catch (err) {
      setError('Task breakdown failed')
      console.error(err)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const generateReminder = useCallback(async (task: Task): Promise<string | null> => {
    if (!hasElectronApi()) {
      return `Don't forget: ${task.title}`
    }

    try {
      setLoading(true)
      setError(null)
      const result = await window.api.ai.generateReminder(task)
      if (result && result.reminderMessage) {
        return result.reminderMessage
      }
      return null
    } catch (err) {
      console.error(err)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  const parseNaturalLanguage = useCallback(async (input: string): Promise<{
    title: string;
    deadline: string | null;
    recurrence: 'daily' | 'weekly' | 'monthly' | null;
    priority: Priority | null;
  } | null> => {
    if (!hasElectronApi()) {
      // Use simple browser parsing
      return browserFallback.parseNaturalLanguage(input)
    }

    try {
      setLoading(true)
      setError(null)
      const result = await window.api.ai.parseNaturalLanguage(input)
      return result
    } catch (err) {
      setError('Failed to parse input')
      console.error(err)
      // Fallback to browser parsing on error
      return browserFallback.parseNaturalLanguage(input)
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    loading,
    error,
    suggestPriority,
    breakdownTask,
    generateReminder,
    parseNaturalLanguage,
  }
}
