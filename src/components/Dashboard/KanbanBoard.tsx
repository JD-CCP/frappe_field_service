import React from 'react'

import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { MoreHorizontal } from 'lucide-react'
import type { Task, KanbanColumn } from '../../types'
import { TaskCard } from '../Tasks/TaskCard'
import { cn, isOverdue, isDueToday } from '../../lib/utils'

interface KanbanBoardProps {
  tasks: Task[]
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onSnooze: (id: string, minutes: number) => void
  onTaskClick: (task: Task) => void
  onUpdateTask: (id: string, updates: Partial<Task>) => void
}

interface SortableTaskCardProps {
  task: Task
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onSnooze: (id: string, minutes: number) => void
  onClick: (task: Task) => void
}

function SortableTaskCard({ task, onComplete, onDelete, onSnooze, onClick }: SortableTaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard
        task={task}
        onComplete={onComplete}
        onDelete={onDelete}
        onSnooze={onSnooze}
        onClick={onClick}
        compact
      />
    </div>
  )
}

function Column({
  column,
  onComplete,
  onDelete,
  onSnooze,
  onTaskClick
}: {
  column: KanbanColumn
  onComplete: (id: string) => void
  onDelete: (id: string) => void
  onSnooze: (id: string, minutes: number) => void
  onTaskClick: (task: Task) => void
}) {
  const columnStyles: Record<string, string> = {
    backlog: 'border-slate-600',
    today: 'border-orange-500/50',
    'in-progress': 'border-blue-500/50',
    done: 'border-green-500/50',
  }

  const headerStyles: Record<string, string> = {
    backlog: 'bg-slate-700',
    today: 'bg-orange-500/20 text-orange-400',
    'in-progress': 'bg-blue-500/20 text-blue-400',
    done: 'bg-green-500/20 text-green-400',
  }

  return (
    <div className={cn(
      'flex flex-col w-72 flex-shrink-0 rounded-xl border bg-slate-800/50',
      columnStyles[column.id]
    )}>
      {/* Header */}
      <div className={cn(
        'flex items-center justify-between p-3 rounded-t-xl',
        headerStyles[column.id]
      )}>
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">{column.title}</h3>
          <span className="text-sm opacity-75">({column.tasks.length})</span>
        </div>
        <button className="p-1 hover:bg-slate-700/50 rounded">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Tasks */}
      <div className="flex-1 p-2 space-y-2 overflow-auto min-h-[200px]">
        <SortableContext
          items={column.tasks.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              onComplete={onComplete}
              onDelete={onDelete}
              onSnooze={onSnooze}
              onClick={onTaskClick}
            />
          ))}
        </SortableContext>

        {column.tasks.length === 0 && (
          <div className="text-center text-slate-500 text-sm py-8">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  )
}

export function KanbanBoard({ tasks, onComplete, onDelete, onSnooze, onTaskClick, onUpdateTask }: KanbanBoardProps) {
  const [activeId, setActiveId] = React.useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // Organize tasks into columns
  const columns: KanbanColumn[] = React.useMemo(() => {
    const activeTasks = tasks.filter(t => t.status !== 'completed' && !t.parentId)
    const completedTasks = tasks.filter(t => t.status === 'completed' && !t.parentId)

    return [
      {
        id: 'backlog',
        title: 'Backlog',
        tasks: activeTasks.filter(t =>
          t.status === 'pending' &&
          !isOverdue(t.deadline) &&
          !isDueToday(t.deadline)
        ),
      },
      {
        id: 'today',
        title: 'Today',
        tasks: activeTasks.filter(t =>
          isDueToday(t.deadline) || isOverdue(t.deadline)
        ).sort((a, b) => {
          // Overdue first, then by priority
          const aOverdue = isOverdue(a.deadline) ? 1 : 0
          const bOverdue = isOverdue(b.deadline) ? 1 : 0
          if (bOverdue !== aOverdue) return bOverdue - aOverdue
          return b.priority - a.priority
        }),
      },
      {
        id: 'in-progress',
        title: 'In Progress',
        tasks: activeTasks.filter(t => t.status === 'in_progress'),
      },
      {
        id: 'done',
        title: 'Done',
        tasks: completedTasks.slice(0, 10), // Show last 10 completed
      },
    ]
  }, [tasks])

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const activeTask = tasks.find(t => t.id === active.id)
    if (!activeTask) return

    // Find which column the task was dropped into
    let targetColumn: string | null = null
    for (const column of columns) {
      if (column.tasks.some(t => t.id === over.id) || column.id === over.id) {
        targetColumn = column.id
        break
      }
    }

    if (!targetColumn) return

    // Update task status based on column
    let newStatus: Task['status'] = activeTask.status
    let updates: Partial<Task> = {}

    switch (targetColumn) {
      case 'backlog':
        newStatus = 'pending'
        break
      case 'today':
        // Set deadline to today if not already
        if (!isDueToday(activeTask.deadline) && !isOverdue(activeTask.deadline)) {
          const today = new Date()
          today.setHours(23, 59, 59)
          updates.deadline = today.toISOString()
        }
        newStatus = 'pending'
        break
      case 'in-progress':
        newStatus = 'in_progress'
        break
      case 'done':
        newStatus = 'completed'
        break
    }

    if (newStatus !== activeTask.status || Object.keys(updates).length > 0) {
      onUpdateTask(activeTask.id, { ...updates, status: newStatus })
    }
  }

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null

  return (
    <div className="h-full">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Kanban Board</h1>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {columns.map((column) => (
            <Column
              key={column.id}
              column={column}
              onComplete={onComplete}
              onDelete={onDelete}
              onSnooze={onSnooze}
              onTaskClick={onTaskClick}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="opacity-90">
              <TaskCard
                task={activeTask}
                onComplete={() => {}}
                onDelete={() => {}}
                onSnooze={() => {}}
                onClick={() => {}}
                compact
              />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
