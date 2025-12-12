import { useState } from 'react'
import { X, Check, Clock, Trash2, Edit2, Plus, Sparkles, Loader2 } from 'lucide-react'
import type { Task, TaskCreateInput } from '../../types'
import { cn, formatDate, formatRelativeDate, getPriorityLabel, getPriorityColor, isOverdue } from '../../lib/utils'
import { useAI } from '../../hooks/useAI'
import { TaskForm } from './TaskForm'

interface TaskDetailProps {
  task: Task
  subtasks: Task[]
  onClose: () => void
  onUpdate: (task: Partial<Task> & { id: string }) => Promise<void>
  onDelete: (id: string) => Promise<void>
  onCreateSubtask: (data: TaskCreateInput) => Promise<void>
}

export function TaskDetail({ task, subtasks, onClose, onUpdate, onDelete, onCreateSubtask }: TaskDetailProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [showSubtaskForm, setShowSubtaskForm] = useState(false)
  const { loading: aiLoading, breakdownTask } = useAI()

  const overdue = isOverdue(task.deadline)

  const handleComplete = async () => {
    await onUpdate({ id: task.id, status: 'completed' })
  }

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this task?')) {
      await onDelete(task.id)
      onClose()
    }
  }

  const handleAIBreakdown = async () => {
    const result = await breakdownTask(task.title, task.description || '')
    if (result) {
      for (const subtaskTitle of result) {
        await onCreateSubtask({
          title: subtaskTitle,
          priority: task.priority,
          parentId: task.id,
        })
      }
    }
  }

  if (isEditing) {
    return (
      <TaskForm
        task={task}
        onSubmit={async (data) => {
          await onUpdate(data as Partial<Task> & { id: string })
          setIsEditing(false)
        }}
        onClose={() => setIsEditing(false)}
      />
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-xl w-full max-w-lg shadow-2xl border border-slate-700 max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700 sticky top-0 bg-slate-800">
          <div className="flex items-center gap-3">
            <button
              onClick={handleComplete}
              className={cn(
                'w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors',
                task.status === 'completed'
                  ? 'bg-green-500 border-green-500'
                  : 'border-slate-500 hover:border-green-500'
              )}
            >
              {task.status === 'completed' && (
                <Check className="w-4 h-4 text-white" />
              )}
            </button>
            <h2 className={cn(
              'text-lg font-semibold',
              task.status === 'completed' && 'line-through text-slate-500'
            )}>
              {task.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 hover:bg-slate-700 rounded"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleDelete}
              className="p-2 hover:bg-slate-700 rounded text-red-400"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-700 rounded"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Priority & Deadline */}
          <div className="flex flex-wrap gap-3">
            <span className={cn(
              'px-3 py-1 rounded-full text-sm text-white',
              getPriorityColor(task.priority)
            )}>
              {getPriorityLabel(task.priority)}
            </span>

            {task.deadline && (
              <span className={cn(
                'px-3 py-1 rounded-full text-sm flex items-center gap-1',
                overdue ? 'bg-red-500/20 text-red-400' : 'bg-slate-700 text-slate-300'
              )}>
                <Clock className="w-3 h-3" />
                {formatRelativeDate(task.deadline)}
              </span>
            )}

            {task.recurrence && (
              <span className="px-3 py-1 rounded-full text-sm bg-purple-500/20 text-purple-300">
                Repeats {task.recurrence}
              </span>
            )}
          </div>

          {/* Description */}
          {task.description && (
            <div className="bg-slate-700/50 rounded-lg p-3">
              <p className="text-slate-300 whitespace-pre-wrap">{task.description}</p>
            </div>
          )}

          {/* Subtasks */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium">Subtasks ({subtasks.length})</h3>
              <div className="flex gap-2">
                <button
                  onClick={handleAIBreakdown}
                  disabled={aiLoading}
                  className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1"
                >
                  {aiLoading ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  AI Breakdown
                </button>
                <button
                  onClick={() => setShowSubtaskForm(true)}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  Add
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {subtasks.map((subtask) => (
                <div
                  key={subtask.id}
                  className="flex items-center gap-2 p-2 bg-slate-700/50 rounded-lg"
                >
                  <button
                    onClick={() => onUpdate({ id: subtask.id, status: subtask.status === 'completed' ? 'pending' : 'completed' })}
                    className={cn(
                      'w-4 h-4 rounded-full border-2 flex items-center justify-center',
                      subtask.status === 'completed'
                        ? 'bg-green-500 border-green-500'
                        : 'border-slate-500'
                    )}
                  >
                    {subtask.status === 'completed' && (
                      <Check className="w-2 h-2 text-white" />
                    )}
                  </button>
                  <span className={cn(
                    'flex-1 text-sm',
                    subtask.status === 'completed' && 'line-through text-slate-500'
                  )}>
                    {subtask.title}
                  </span>
                </div>
              ))}

              {subtasks.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-4">
                  No subtasks yet. Add some or let AI break down this task.
                </p>
              )}
            </div>
          </div>

          {/* Metadata */}
          <div className="text-xs text-slate-500 pt-4 border-t border-slate-700">
            <p>Created: {formatDate(task.createdAt)}</p>
            {task.completedAt && <p>Completed: {formatDate(task.completedAt)}</p>}
          </div>
        </div>

        {/* Subtask form modal */}
        {showSubtaskForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-slate-800 rounded-xl p-4 w-80 border border-slate-700">
              <h3 className="font-medium mb-3">Add Subtask</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  const form = e.target as HTMLFormElement
                  const title = (form.elements.namedItem('title') as HTMLInputElement).value
                  if (title.trim()) {
                    await onCreateSubtask({
                      title: title.trim(),
                      priority: task.priority,
                      parentId: task.id,
                    })
                    setShowSubtaskForm(false)
                  }
                }}
              >
                <input
                  name="title"
                  type="text"
                  placeholder="Subtask title"
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500"
                  autoFocus
                />
                <div className="flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => setShowSubtaskForm(false)}
                    className="flex-1 py-2 bg-slate-700 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2 bg-blue-600 rounded-lg"
                  >
                    Add
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
