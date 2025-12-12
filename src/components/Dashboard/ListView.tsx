import React, { useState, useMemo } from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown, Check, Trash2, Filter } from 'lucide-react'
import type { Task, Priority } from '../../types'
import { cn, formatRelativeDate, getPriorityLabel, getPriorityColor, isOverdue } from '../../lib/utils'

interface ListViewProps {
  tasks: Task[]
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onTaskClick: (task: Task) => void
}

type SortField = 'title' | 'priority' | 'deadline' | 'status' | 'createdAt'
type SortDirection = 'asc' | 'desc'

interface SortConfig {
  field: SortField
  direction: SortDirection
}

export function ListView({ tasks, onComplete, onDelete, onTaskClick }: ListViewProps) {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: 'deadline',
    direction: 'asc',
  })
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'completed'>('active')
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all')
  const [selectedTasks, setSelectedTasks] = useState<Set<string>>(new Set())

  const handleSort = (field: SortField) => {
    setSortConfig((current) => ({
      field,
      direction: current.field === field && current.direction === 'asc' ? 'desc' : 'asc',
    }))
  }

  const filteredAndSortedTasks = useMemo(() => {
    // Filter parent tasks only (no subtasks in main list)
    let result = tasks.filter(t => !t.parentId)

    // Apply status filter
    if (filterStatus === 'active') {
      result = result.filter(t => t.status !== 'completed')
    } else if (filterStatus === 'completed') {
      result = result.filter(t => t.status === 'completed')
    }

    // Apply priority filter
    if (filterPriority !== 'all') {
      result = result.filter(t => t.priority === filterPriority)
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0

      switch (sortConfig.field) {
        case 'title':
          comparison = a.title.localeCompare(b.title)
          break
        case 'priority':
          comparison = b.priority - a.priority
          break
        case 'deadline':
          if (!a.deadline && !b.deadline) comparison = 0
          else if (!a.deadline) comparison = 1
          else if (!b.deadline) comparison = -1
          else comparison = new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
          break
        case 'status':
          comparison = a.status.localeCompare(b.status)
          break
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          break
      }

      return sortConfig.direction === 'asc' ? comparison : -comparison
    })

    return result
  }, [tasks, sortConfig, filterStatus, filterPriority])

  const toggleSelectTask = (id: string) => {
    setSelectedTasks((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const toggleSelectAll = () => {
    if (selectedTasks.size === filteredAndSortedTasks.length) {
      setSelectedTasks(new Set())
    } else {
      setSelectedTasks(new Set(filteredAndSortedTasks.map(t => t.id)))
    }
  }

  const handleBulkComplete = () => {
    selectedTasks.forEach((id) => onComplete(id))
    setSelectedTasks(new Set())
  }

  const handleBulkDelete = () => {
    if (confirm(`Delete ${selectedTasks.size} tasks?`)) {
      selectedTasks.forEach((id) => onDelete(id))
      setSelectedTasks(new Set())
    }
  }

  const SortHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center gap-1 hover:text-white transition-colors"
    >
      {children}
      {sortConfig.field === field ? (
        sortConfig.direction === 'asc' ? (
          <ArrowUp className="w-3 h-3" />
        ) : (
          <ArrowDown className="w-3 h-3" />
        )
      ) : (
        <ArrowUpDown className="w-3 h-3 opacity-50" />
      )}
    </button>
  )

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">All Tasks</h1>
        <p className="text-slate-400">{filteredAndSortedTasks.length} tasks</p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-1.5 text-sm"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value === 'all' ? 'all' : Number(e.target.value) as Priority)}
          className="bg-slate-700 border border-slate-600 rounded-lg px-3 py-1.5 text-sm"
        >
          <option value="all">All Priorities</option>
          <option value="5">Critical</option>
          <option value="4">High</option>
          <option value="3">Medium</option>
          <option value="2">Low</option>
          <option value="1">Minimal</option>
        </select>

        {/* Bulk actions */}
        {selectedTasks.size > 0 && (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-sm text-slate-400">{selectedTasks.size} selected</span>
            <button
              onClick={handleBulkComplete}
              className="flex items-center gap-1 px-3 py-1.5 bg-green-600 rounded-lg text-sm hover:bg-green-500"
            >
              <Check className="w-4 h-4" /> Complete
            </button>
            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-1 px-3 py-1.5 bg-red-600 rounded-lg text-sm hover:bg-red-500"
            >
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-700/50 text-slate-400 text-sm">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={selectedTasks.size === filteredAndSortedTasks.length && filteredAndSortedTasks.length > 0}
                  onChange={toggleSelectAll}
                  className="rounded border-slate-500"
                />
              </th>
              <th className="px-4 py-3 text-left">
                <SortHeader field="title">Task</SortHeader>
              </th>
              <th className="px-4 py-3 text-left w-28">
                <SortHeader field="priority">Priority</SortHeader>
              </th>
              <th className="px-4 py-3 text-left w-36">
                <SortHeader field="deadline">Deadline</SortHeader>
              </th>
              <th className="px-4 py-3 text-left w-28">
                <SortHeader field="status">Status</SortHeader>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {filteredAndSortedTasks.map((task) => {
              const overdue = isOverdue(task.deadline)

              return (
                <tr
                  key={task.id}
                  onClick={() => onTaskClick(task)}
                  className={cn(
                    'hover:bg-slate-700/50 cursor-pointer transition-colors',
                    overdue && 'bg-red-500/5'
                  )}
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedTasks.has(task.id)}
                      onChange={(e) => {
                        e.stopPropagation()
                        toggleSelectTask(task.id)
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded border-slate-500"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onComplete(task.id)
                        }}
                        className={cn(
                          'w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0',
                          task.status === 'completed'
                            ? 'bg-green-500 border-green-500'
                            : 'border-slate-500 hover:border-green-500'
                        )}
                      >
                        {task.status === 'completed' && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </button>
                      <span className={cn(
                        task.status === 'completed' && 'line-through text-slate-500'
                      )}>
                        {task.title}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      'px-2 py-0.5 rounded-full text-xs text-white',
                      getPriorityColor(task.priority)
                    )}>
                      {getPriorityLabel(task.priority)}
                    </span>
                  </td>
                  <td className={cn(
                    'px-4 py-3 text-sm',
                    overdue ? 'text-red-400' : 'text-slate-400'
                  )}>
                    {formatRelativeDate(task.deadline)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn(
                      'px-2 py-0.5 rounded-full text-xs',
                      task.status === 'completed' && 'bg-green-500/20 text-green-400',
                      task.status === 'pending' && 'bg-slate-600 text-slate-300',
                      task.status === 'in_progress' && 'bg-blue-500/20 text-blue-400'
                    )}>
                      {task.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              )
            })}

            {filteredAndSortedTasks.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No tasks found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
