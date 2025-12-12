import type { Task, NudgeConfig, Priority } from './types'

// Notification frequency matrix (in minutes)
// Based on priority and days to deadline
const FREQUENCY_MATRIX: Record<Priority, Record<string, number>> = {
  5: { // Critical
    'overdue': 10,
    'today': 15,
    '1-3days': 60,
    '3-7days': 120,
    'later': 240,
    'none': 180, // No deadline
  },
  4: { // High
    'overdue': 15,
    'today': 30,
    '1-3days': 120,
    '3-7days': 240,
    'later': 360,
    'none': 240,
  },
  3: { // Medium
    'overdue': 30,
    'today': 60,
    '1-3days': 240,
    '3-7days': 480,
    'later': 720,
    'none': 360,
  },
  2: { // Low
    'overdue': 60,
    'today': 120,
    '1-3days': 360,
    '3-7days': 720,
    'later': 1440, // Once daily
    'none': 720,
  },
  1: { // Minimal
    'overdue': 120,
    'today': 240,
    '1-3days': 720,
    '3-7days': 1440,
    'later': 1440,
    'none': 1440,
  },
}

// Sound thresholds - when to play sound with notification
const SOUND_THRESHOLDS: Record<Priority, string[]> = {
  5: ['overdue', 'today', '1-3days'],
  4: ['overdue', 'today'],
  3: ['overdue', 'today'],
  2: ['overdue'],
  1: ['overdue'],
}

function getDeadlineCategory(deadline: string | null): string {
  if (!deadline) return 'none'

  const now = new Date()
  const deadlineDate = new Date(deadline)
  const diffMs = deadlineDate.getTime() - now.getTime()
  const diffDays = diffMs / (1000 * 60 * 60 * 24)

  if (diffDays < 0) return 'overdue'
  if (diffDays < 1) return 'today'
  if (diffDays <= 3) return '1-3days'
  if (diffDays <= 7) return '3-7days'
  return 'later'
}

export function calculateNudgeConfig(task: Task): NudgeConfig {
  const priority = task.priority
  const deadlineCategory = getDeadlineCategory(task.deadline)

  const baseFrequency = FREQUENCY_MATRIX[priority][deadlineCategory]
  const withSound = SOUND_THRESHOLDS[priority].includes(deadlineCategory)

  // Generate appropriate message based on urgency
  let message: string

  if (deadlineCategory === 'overdue') {
    message = `OVERDUE: ${task.title} - needs immediate attention!`
  } else if (deadlineCategory === 'today') {
    message = `Due today: ${task.title}`
  } else if (deadlineCategory === '1-3days') {
    const daysLeft = task.deadline
      ? Math.ceil((new Date(task.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      : 0
    message = `${daysLeft} day${daysLeft > 1 ? 's' : ''} left: ${task.title}`
  } else {
    message = `Reminder: ${task.title}`
  }

  // Add priority indicator for high priority tasks
  if (priority >= 4) {
    message = `[Priority ${priority}] ${message}`
  }

  return {
    frequency: baseFrequency,
    withSound,
    message,
  }
}

export function getUrgencyLevel(task: Task): 'critical' | 'high' | 'medium' | 'low' {
  const deadlineCategory = getDeadlineCategory(task.deadline)

  if (deadlineCategory === 'overdue') return 'critical'
  if (task.priority >= 4 && deadlineCategory === 'today') return 'critical'
  if (task.priority >= 4 || deadlineCategory === 'today') return 'high'
  if (task.priority >= 3 || deadlineCategory === '1-3days') return 'medium'
  return 'low'
}

export function formatDeadline(deadline: string | null): string {
  if (!deadline) return 'No deadline'

  const deadlineDate = new Date(deadline)
  const now = new Date()
  const diffMs = deadlineDate.getTime() - now.getTime()
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays < 0) {
    const overdueDays = Math.abs(diffDays)
    return `Overdue by ${overdueDays} day${overdueDays > 1 ? 's' : ''}`
  }
  if (diffDays === 0) return 'Due today'
  if (diffDays === 1) return 'Due tomorrow'
  if (diffDays <= 7) return `Due in ${diffDays} days`

  return deadlineDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: deadlineDate.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
  })
}
