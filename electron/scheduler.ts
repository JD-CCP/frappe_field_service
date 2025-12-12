import schedule from 'node-schedule'
import { BrowserWindow } from 'electron'
import type { Task, NudgeConfig } from './types'
import { calculateNudgeConfig } from './notifications'

const scheduledJobs: Map<string, schedule.Job[]> = new Map()

export function scheduleReminders(task: Task) {
  // Cancel existing reminders for this task
  cancelReminders(task.id)

  if (task.status === 'completed') return
  if (task.snoozedUntil && new Date(task.snoozedUntil) > new Date()) return

  const nudgeConfig = calculateNudgeConfig(task)
  const jobs: schedule.Job[] = []

  // Schedule recurring nudges based on calculated frequency
  const rule = new schedule.RecurrenceRule()
  const intervalMinutes = nudgeConfig.frequency

  // For very frequent nudges (< 60 min), use minute-based scheduling
  if (intervalMinutes < 60) {
    // Schedule every N minutes
    const job = schedule.scheduleJob(`*/${intervalMinutes} * * * *`, () => {
      sendTaskReminder(task, nudgeConfig)
    })
    if (job) jobs.push(job)
  } else {
    // For hourly+ nudges, schedule at specific hours
    const intervalHours = Math.floor(intervalMinutes / 60)
    const hours = []
    for (let h = 8; h <= 22; h += intervalHours) { // Only during waking hours 8am-10pm
      hours.push(h)
    }
    rule.hour = hours
    rule.minute = 0

    const job = schedule.scheduleJob(rule, () => {
      sendTaskReminder(task, nudgeConfig)
    })
    if (job) jobs.push(job)
  }

  // If there's a deadline, schedule an urgent reminder at deadline time
  if (task.deadline) {
    const deadlineDate = new Date(task.deadline)
    if (deadlineDate > new Date()) {
      const deadlineJob = schedule.scheduleJob(deadlineDate, () => {
        sendTaskReminder(task, {
          ...nudgeConfig,
          withSound: true,
          message: `DEADLINE NOW: ${task.title}`
        })
      })
      if (deadlineJob) jobs.push(deadlineJob)

      // Also schedule 1 hour before deadline warning
      const oneHourBefore = new Date(deadlineDate.getTime() - 60 * 60 * 1000)
      if (oneHourBefore > new Date()) {
        const warningJob = schedule.scheduleJob(oneHourBefore, () => {
          sendTaskReminder(task, {
            ...nudgeConfig,
            withSound: true,
            message: `1 HOUR LEFT: ${task.title}`
          })
        })
        if (warningJob) jobs.push(warningJob)
      }
    }
  }

  if (jobs.length > 0) {
    scheduledJobs.set(task.id, jobs)
  }
}

export function cancelReminders(taskId: string) {
  const jobs = scheduledJobs.get(taskId)
  if (jobs) {
    jobs.forEach(job => job.cancel())
    scheduledJobs.delete(taskId)
  }
}

export function cancelAllReminders() {
  scheduledJobs.forEach((jobs) => {
    jobs.forEach(job => job.cancel())
  })
  scheduledJobs.clear()
}

export function snoozeTask(taskId: string, minutes: number) {
  cancelReminders(taskId)

  const snoozeUntil = new Date(Date.now() + minutes * 60 * 1000)

  // Schedule to resume reminders after snooze
  schedule.scheduleJob(snoozeUntil, () => {
    // Re-fetch task and reschedule
    const windows = BrowserWindow.getAllWindows()
    if (windows.length > 0) {
      windows[0].webContents.send('snooze-ended', taskId)
    }
  })

  return snoozeUntil.toISOString()
}

function sendTaskReminder(task: Task, config: NudgeConfig) {
  const windows = BrowserWindow.getAllWindows()
  if (windows.length > 0) {
    windows[0].webContents.send('task-reminder', {
      task,
      config
    })
  }
}

// Get count of active reminder jobs
export function getActiveRemindersCount(): number {
  let count = 0
  scheduledJobs.forEach((jobs) => {
    count += jobs.length
  })
  return count
}
