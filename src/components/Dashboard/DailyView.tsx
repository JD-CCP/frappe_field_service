import React from 'react'
import { AlertTriangle, Calendar, RotateCcw, Clock } from 'lucide-react'
import type { Task, DashboardData } from '../../types'
import { TaskCard } from '../Tasks/TaskCard'
import { cn } from '../../lib/utils'

interface DailyViewProps {
  data: DashboardData
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onSnooze: (id: string, minutes: number) => void
  onTaskClick: (task: Task) => void
}

interface SectionProps {
  title: string
  icon: React.ReactNode
  tasks: Task[]
  emptyMessage: string
  variant?: 'danger' | 'warning' | 'info' | 'default'
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onSnooze: (id: string, minutes: number) => void
  onTaskClick: (task: Task) => void
}

function Section({ title, icon, tasks, emptyMessage, variant = 'default', onComplete, onDelete, onSnooze, onTaskClick }: SectionProps) {
  const variantStyles = {
    danger: 'border-red-500/30 bg-red-500/5',
    warning: 'border-orange-500/30 bg-orange-500/5',
    info: 'border-blue-500/30 bg-blue-500/5',
    default: 'border-slate-700 bg-slate-800/50',
  }

  const headerStyles = {
    danger: 'text-red-400',
    warning: 'text-orange-400',
    info: 'text-blue-400',
    default: 'text-slate-300',
  }

  return (
    <div className={cn('rounded-xl border p-4', variantStyles[variant])}>
      <div className={cn('flex items-center gap-2 mb-3', headerStyles[variant])}>
        {icon}
        <h2 className="font-semibold">{title}</h2>
        <span className="text-sm opacity-75">({tasks.length})</span>
      </div>

      {tasks.length > 0 ? (
        <div className="space-y-2">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onComplete={onComplete}
              onDelete={onDelete}
              onSnooze={onSnooze}
              onClick={onTaskClick}
              compact
            />
          ))}
        </div>
      ) : (
        <p className="text-slate-500 text-sm text-center py-4">{emptyMessage}</p>
      )}
    </div>
  )
}

export function DailyView({ data, onComplete, onDelete, onSnooze, onTaskClick }: DailyViewProps) {
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  })

  const totalActive = data.overdue.length + data.dueToday.length + data.recurring.length + data.upcoming.length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Today's Focus</h1>
          <p className="text-slate-400">{today}</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold">{totalActive}</p>
          <p className="text-slate-400 text-sm">active tasks</p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className={cn(
          'rounded-lg p-3 text-center',
          data.overdue.length > 0 ? 'bg-red-500/20 text-red-400' : 'bg-slate-800 text-slate-400'
        )}>
          <p className="text-2xl font-bold">{data.overdue.length}</p>
          <p className="text-xs">Overdue</p>
        </div>
        <div className={cn(
          'rounded-lg p-3 text-center',
          data.dueToday.length > 0 ? 'bg-orange-500/20 text-orange-400' : 'bg-slate-800 text-slate-400'
        )}>
          <p className="text-2xl font-bold">{data.dueToday.length}</p>
          <p className="text-xs">Due Today</p>
        </div>
        <div className="rounded-lg p-3 text-center bg-purple-500/20 text-purple-400">
          <p className="text-2xl font-bold">{data.recurring.length}</p>
          <p className="text-xs">Recurring</p>
        </div>
        <div className="rounded-lg p-3 text-center bg-blue-500/20 text-blue-400">
          <p className="text-2xl font-bold">{data.upcoming.length}</p>
          <p className="text-xs">This Week</p>
        </div>
      </div>

      {/* Task Sections */}
      <div className="space-y-4">
        {/* Overdue - Always show if any */}
        {data.overdue.length > 0 && (
          <Section
            title="Overdue"
            icon={<AlertTriangle className="w-5 h-5" />}
            tasks={data.overdue}
            emptyMessage=""
            variant="danger"
            onComplete={onComplete}
            onDelete={onDelete}
            onSnooze={onSnooze}
            onTaskClick={onTaskClick}
          />
        )}

        {/* Due Today */}
        <Section
          title="Due Today"
          icon={<Calendar className="w-5 h-5" />}
          tasks={data.dueToday}
          emptyMessage="Nothing due today!"
          variant="warning"
          onComplete={onComplete}
          onDelete={onDelete}
          onSnooze={onSnooze}
          onTaskClick={onTaskClick}
        />

        {/* Daily Recurring */}
        <Section
          title="Recurring Tasks"
          icon={<RotateCcw className="w-5 h-5" />}
          tasks={data.recurring}
          emptyMessage="No recurring tasks"
          variant="info"
          onComplete={onComplete}
          onDelete={onDelete}
          onSnooze={onSnooze}
          onTaskClick={onTaskClick}
        />

        {/* Upcoming This Week */}
        <Section
          title="Coming Up This Week"
          icon={<Clock className="w-5 h-5" />}
          tasks={data.upcoming}
          emptyMessage="Your week looks clear!"
          variant="default"
          onComplete={onComplete}
          onDelete={onDelete}
          onSnooze={onSnooze}
          onTaskClick={onTaskClick}
        />
      </div>
    </div>
  )
}
