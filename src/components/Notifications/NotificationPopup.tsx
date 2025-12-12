import { useEffect, useState } from 'react'
import { X, Clock, Check, AlertTriangle } from 'lucide-react'
import type { Task, NudgeConfig } from '../../types'
import { cn, getPriorityColor, getPriorityLabel } from '../../lib/utils'

interface NotificationPopupProps {
  task: Task
  config: NudgeConfig
  onDismiss: () => void
  onComplete: () => void
  onSnooze: (minutes: number) => void
}

export function NotificationPopup({ task, config, onDismiss, onComplete, onSnooze }: NotificationPopupProps) {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // Animate in
    const timer = setTimeout(() => setIsVisible(true), 10)
    return () => clearTimeout(timer)
  }, [])

  const handleDismiss = () => {
    setIsVisible(false)
    setTimeout(onDismiss, 200)
  }

  const isUrgent = task.priority >= 4

  return (
    <div
      className={cn(
        'fixed top-4 right-4 w-96 bg-slate-800 rounded-xl shadow-2xl border overflow-hidden transition-all duration-200 z-[100]',
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0',
        isUrgent ? 'border-red-500/50' : 'border-slate-700'
      )}
    >
      {/* Urgent indicator */}
      {isUrgent && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-red-500" />
      )}

      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            {isUrgent && <AlertTriangle className="w-5 h-5 text-red-400" />}
            <span className={cn(
              'px-2 py-0.5 rounded-full text-xs text-white',
              getPriorityColor(task.priority)
            )}>
              {getPriorityLabel(task.priority)}
            </span>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 hover:bg-slate-700 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <h3 className="font-semibold text-lg mb-1">{task.title}</h3>
        <p className="text-slate-300 text-sm">{config.message}</p>

        {/* Actions */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={onComplete}
            className="flex-1 py-2 bg-green-600 rounded-lg hover:bg-green-500 flex items-center justify-center gap-2 text-sm"
          >
            <Check className="w-4 h-4" /> Done
          </button>
          <div className="flex gap-1">
            <button
              onClick={() => onSnooze(15)}
              className="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 text-sm flex items-center gap-1"
              title="Snooze 15 minutes"
            >
              <Clock className="w-3 h-3" /> 15m
            </button>
            <button
              onClick={() => onSnooze(60)}
              className="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 text-sm flex items-center gap-1"
              title="Snooze 1 hour"
            >
              <Clock className="w-3 h-3" /> 1h
            </button>
            <button
              onClick={() => onSnooze(180)}
              className="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 text-sm flex items-center gap-1"
              title="Snooze 3 hours"
            >
              <Clock className="w-3 h-3" /> 3h
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
