import React from 'react'
import { Check, Clock, Trash2, MoreVertical, AlertTriangle, Sparkles } from 'lucide-react'
import type { Task } from '../../types'
import { cn, formatRelativeDate, getPriorityLabel, getPriorityColor, isOverdue } from '../../lib/utils'

interface TaskCardProps {
  task: Task
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onSnooze: (id: string, minutes: number) => void
  onClick: (task: Task) => void
  compact?: boolean
}

export function TaskCard({ task, onComplete, onDelete, onSnooze, onClick, compact = false }: TaskCardProps) {
  const [showMenu, setShowMenu] = React.useState(false)
  const overdue = isOverdue(task.deadline)

  const handleComplete = (e: React.MouseEvent) => {
    e.stopPropagation()
    onComplete(task.id)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    onDelete(task.id)
    setShowMenu(false)
  }

  const handleSnooze = (e: React.MouseEvent, minutes: number) => {
    e.stopPropagation()
    onSnooze(task.id, minutes)
    setShowMenu(false)
  }

  return (
    <div
      onClick={() => onClick(task)}
      className={cn(
        'task-card relative rounded-lg border cursor-pointer',
        'bg-slate-800 border-slate-700 hover:border-slate-600',
        overdue && 'border-red-500/50 overdue-pulse',
        compact ? 'p-3' : 'p-4'
      )}
    >
      <div className="flex items-start gap-3">
        {/* Complete button */}
        <button
          onClick={handleComplete}
          className={cn(
            'flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center',
            'transition-colors hover:bg-slate-700',
            task.status === 'completed'
              ? 'bg-green-500 border-green-500'
              : 'border-slate-500'
          )}
        >
          {task.status === 'completed' && (
            <Check className="w-3 h-3 text-white" />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className={cn(
              'font-medium truncate',
              task.status === 'completed' && 'line-through text-slate-500'
            )}>
              {task.title}
            </h3>
            {task.aiSuggestedPriority && (
              <span title="AI suggested priority">
                <Sparkles className="w-3 h-3 text-purple-400" />
              </span>
            )}
          </div>

          {!compact && task.description && (
            <p className="text-sm text-slate-400 mt-1 line-clamp-2">
              {task.description}
            </p>
          )}

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {/* Priority badge */}
            <span className={cn(
              'text-xs px-2 py-0.5 rounded-full text-white',
              getPriorityColor(task.priority)
            )}>
              {getPriorityLabel(task.priority)}
            </span>

            {/* Deadline */}
            {task.deadline && (
              <span className={cn(
                'text-xs flex items-center gap-1',
                overdue ? 'text-red-400' : 'text-slate-400'
              )}>
                {overdue && <AlertTriangle className="w-3 h-3" />}
                <Clock className="w-3 h-3" />
                {formatRelativeDate(task.deadline)}
              </span>
            )}

            {/* Recurrence badge */}
            {task.recurrence && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300">
                {task.recurrence}
              </span>
            )}
          </div>
        </div>

        {/* Actions menu */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setShowMenu(!showMenu)
            }}
            className="p-1 hover:bg-slate-700 rounded"
          >
            <MoreVertical className="w-4 h-4 text-slate-400" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-8 z-10 w-40 bg-slate-700 rounded-lg shadow-lg border border-slate-600 py-1">
              <button
                onClick={(e) => handleSnooze(e, 15)}
                className="w-full px-3 py-2 text-left text-sm hover:bg-slate-600 flex items-center gap-2"
              >
                <Clock className="w-4 h-4" /> Snooze 15m
              </button>
              <button
                onClick={(e) => handleSnooze(e, 60)}
                className="w-full px-3 py-2 text-left text-sm hover:bg-slate-600 flex items-center gap-2"
              >
                <Clock className="w-4 h-4" /> Snooze 1h
              </button>
              <button
                onClick={(e) => handleSnooze(e, 180)}
                className="w-full px-3 py-2 text-left text-sm hover:bg-slate-600 flex items-center gap-2"
              >
                <Clock className="w-4 h-4" /> Snooze 3h
              </button>
              <hr className="my-1 border-slate-600" />
              <button
                onClick={handleDelete}
                className="w-full px-3 py-2 text-left text-sm hover:bg-slate-600 flex items-center gap-2 text-red-400"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
