import React, { useState } from 'react'
import { X, Sparkles, Loader2, ChevronDown } from 'lucide-react'
import type { Task, TaskCreateInput, TaskUpdateInput, Priority, RecurrenceType } from '../../types'
import { useAI } from '../../hooks/useAI'
import { cn, getPriorityLabel, getPriorityColor } from '../../lib/utils'

interface TaskFormProps {
  task?: Task | null
  onSubmit: (data: TaskCreateInput | TaskUpdateInput) => Promise<void>
  onClose: () => void
  onCreateSubtasks?: (subtasks: string[]) => void
}

export function TaskForm({ task, onSubmit, onClose, onCreateSubtasks }: TaskFormProps) {
  const [title, setTitle] = useState(task?.title || '')
  const [description, setDescription] = useState(task?.description || '')
  const [priority, setPriority] = useState<Priority>(task?.priority || 3)
  const [deadline, setDeadline] = useState(
    task?.deadline ? new Date(task.deadline).toISOString().slice(0, 16) : ''
  )
  const [recurrence, setRecurrence] = useState<RecurrenceType>(task?.recurrence || null)
  const [showAISuggestion, setShowAISuggestion] = useState(false)
  const [aiReasoning, setAiReasoning] = useState('')

  const { loading: aiLoading, suggestPriority, breakdownTask } = useAI()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    const data: TaskCreateInput | TaskUpdateInput = {
      ...(task && { id: task.id }),
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      deadline: deadline ? new Date(deadline).toISOString() : undefined,
      recurrence,
    }

    await onSubmit(data)
    onClose()
  }

  const handleAISuggestPriority = async () => {
    const result = await suggestPriority(title, description, deadline || undefined)
    if (result) {
      setPriority(result.priority)
      setAiReasoning(result.reasoning)
      setShowAISuggestion(true)
    }
  }

  const handleAIBreakdown = async () => {
    const subtasks = await breakdownTask(title, description)
    if (subtasks && onCreateSubtasks) {
      onCreateSubtasks(subtasks)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-xl w-full max-w-lg shadow-2xl border border-slate-700">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700">
          <h2 className="text-lg font-semibold">
            {task ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-700 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500"
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details..."
              rows={3}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Priority with AI suggestion */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium">Priority</label>
              <button
                type="button"
                onClick={handleAISuggestPriority}
                disabled={aiLoading || !title}
                className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 disabled:opacity-50"
              >
                {aiLoading ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <Sparkles className="w-3 h-3" />
                )}
                AI Suggest
              </button>
            </div>
            <div className="flex gap-2">
              {([1, 2, 3, 4, 5] as Priority[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={cn(
                    'flex-1 py-2 rounded-lg text-sm font-medium transition-colors',
                    priority === p
                      ? `${getPriorityColor(p)} text-white`
                      : 'bg-slate-700 hover:bg-slate-600'
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {getPriorityLabel(priority)}
            </div>
            {showAISuggestion && aiReasoning && (
              <div className="mt-2 p-2 bg-purple-500/10 border border-purple-500/30 rounded-lg text-xs text-purple-300">
                <Sparkles className="w-3 h-3 inline mr-1" />
                {aiReasoning}
              </div>
            )}
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-sm font-medium mb-1">Deadline</label>
            <input
              type="datetime-local"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Recurrence */}
          <div>
            <label className="block text-sm font-medium mb-1">Repeat</label>
            <div className="relative">
              <select
                value={recurrence || ''}
                onChange={(e) => setRecurrence(e.target.value as RecurrenceType || null)}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500 appearance-none"
              >
                <option value="">Don't repeat</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* AI Breakdown button */}
          {title && onCreateSubtasks && (
            <button
              type="button"
              onClick={handleAIBreakdown}
              disabled={aiLoading}
              className="w-full py-2 bg-purple-500/20 text-purple-300 rounded-lg hover:bg-purple-500/30 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {aiLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              Break Down with AI
            </button>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 py-2 bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors disabled:opacity-50"
            >
              {task ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
