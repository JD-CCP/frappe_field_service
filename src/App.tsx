import { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard,
  Columns,
  List,
  Plus,
  Settings,
  Sparkles,
  Search
} from 'lucide-react'
import type { Task, NudgeConfig, TaskCreateInput } from './types'
import { useTasks, useDashboardData } from './hooks/useTasks'
import { useAI } from './hooks/useAI'
import { DailyView } from './components/Dashboard/DailyView'
import { KanbanBoard } from './components/Dashboard/KanbanBoard'
import { ListView } from './components/Dashboard/ListView'
import { TaskForm } from './components/Tasks/TaskForm'
import { TaskDetail } from './components/Tasks/TaskDetail'
import { SettingsPanel } from './components/Settings/SettingsPanel'
import { NotificationPopup } from './components/Notifications/NotificationPopup'
import { cn } from './lib/utils'

type ViewType = 'daily' | 'kanban' | 'list'

interface PendingNotification {
  task: Task
  config: NudgeConfig
}

export default function App() {
  const [currentView, setCurrentView] = useState<ViewType>('daily')
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [quickAddInput, setQuickAddInput] = useState('')
  const [notifications, setNotifications] = useState<PendingNotification[]>([])

  const {
    tasks,
    loading,
    createTask,
    updateTask,
    deleteTask,
    completeTask,
    snoozeTask,
  } = useTasks()

  const dashboardData = useDashboardData(tasks)
  const { parseNaturalLanguage, loading: aiLoading } = useAI()

  // Get subtasks for selected task
  const subtasks = selectedTask
    ? tasks.filter(t => t.parentId === selectedTask.id)
    : []

  // Listen for IPC events
  useEffect(() => {
    if (!window.api) return

    // Quick add task shortcut
    window.api.on('quick-add-task', () => {
      setShowTaskForm(true)
    })

    // Show today view
    window.api.on('show-today', () => {
      setCurrentView('daily')
    })

    // Task reminder notification
    window.api.on('task-reminder', ({ task, config }: { task: Task; config: NudgeConfig }) => {
      setNotifications(prev => [...prev, { task, config }])

      // Also show native notification
      window.api.notification.show(
        task.title,
        config.message,
        config.withSound
      )
    })

    return () => {
      // Cleanup listeners if needed
    }
  }, [])

  // Load settings and set default view
  useEffect(() => {
    window.api?.settings.get().then((settings) => {
      if (settings.defaultView) {
        setCurrentView(settings.defaultView)
      }
    })
  }, [])

  // Handle quick add with AI parsing
  const handleQuickAdd = async () => {
    if (!quickAddInput.trim()) return

    // Try AI parsing first
    const parsed = await parseNaturalLanguage(quickAddInput)

    if (parsed) {
      await createTask({
        title: parsed.title,
        deadline: parsed.deadline || undefined,
        recurrence: parsed.recurrence || undefined,
        priority: parsed.priority || 3,
      })
    } else {
      // Fallback to simple task creation
      await createTask({ title: quickAddInput.trim() })
    }

    setQuickAddInput('')
  }

  const handleCompleteTask = useCallback(async (id: string) => {
    await completeTask(id)
  }, [completeTask])

  const handleDeleteTask = useCallback(async (id: string) => {
    await deleteTask(id)
    if (selectedTask?.id === id) {
      setSelectedTask(null)
    }
  }, [deleteTask, selectedTask])

  const handleSnoozeTask = useCallback(async (id: string, minutes: number) => {
    await snoozeTask(id, minutes)
  }, [snoozeTask])

  const handleTaskClick = useCallback((task: Task) => {
    setSelectedTask(task)
  }, [])

  const handleUpdateTask = useCallback(async (id: string, updates: Partial<Task>) => {
    await updateTask({ id, ...updates })
  }, [updateTask])

  const handleCreateSubtask = useCallback(async (data: TaskCreateInput) => {
    await createTask(data)
  }, [createTask])

  const handleNotificationComplete = useCallback(async (task: Task) => {
    await completeTask(task.id)
    setNotifications(prev => prev.filter(n => n.task.id !== task.id))
  }, [completeTask])

  const handleNotificationSnooze = useCallback(async (task: Task, minutes: number) => {
    await snoozeTask(task.id, minutes)
    setNotifications(prev => prev.filter(n => n.task.id !== task.id))
  }, [snoozeTask])

  const handleNotificationDismiss = useCallback((taskId: string) => {
    setNotifications(prev => prev.filter(n => n.task.id !== taskId))
  }, [])

  const navItems = [
    { id: 'daily' as const, icon: LayoutDashboard, label: 'Today' },
    { id: 'kanban' as const, icon: Columns, label: 'Kanban' },
    { id: 'list' as const, icon: List, label: 'All Tasks' },
  ]

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading Fisk...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex bg-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col">
        {/* Logo */}
        <div className="p-4 border-b border-slate-700">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <span className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              F
            </span>
            Fisk
          </h1>
          <p className="text-xs text-slate-400 mt-1">Smart Todo Manager</p>
        </div>

        {/* Quick Add */}
        <div className="p-4 border-b border-slate-700">
          <div className="relative">
            <input
              type="text"
              value={quickAddInput}
              onChange={(e) => setQuickAddInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleQuickAdd()}
              placeholder="Quick add task..."
              className="w-full pl-9 pr-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-sm focus:outline-none focus:border-blue-500"
            />
            {aiLoading ? (
              <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400 animate-pulse" />
            ) : (
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            )}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Try: "Call mom tomorrow" or "Weekly report every Monday"
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={cn(
                'w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors mb-1',
                currentView === item.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-700'
              )}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>

        {/* Bottom actions */}
        <div className="p-4 border-t border-slate-700 space-y-2">
          <button
            onClick={() => setShowTaskForm(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-500 transition-colors"
          >
            <Plus className="w-5 h-5" />
            New Task
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
          >
            <Settings className="w-5 h-5" />
            Settings
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto p-6">
        {currentView === 'daily' && (
          <DailyView
            data={dashboardData}
            onComplete={handleCompleteTask}
            onDelete={handleDeleteTask}
            onSnooze={handleSnoozeTask}
            onTaskClick={handleTaskClick}
          />
        )}
        {currentView === 'kanban' && (
          <KanbanBoard
            tasks={tasks}
            onComplete={handleCompleteTask}
            onDelete={handleDeleteTask}
            onSnooze={handleSnoozeTask}
            onTaskClick={handleTaskClick}
            onUpdateTask={handleUpdateTask}
          />
        )}
        {currentView === 'list' && (
          <ListView
            tasks={tasks}
            onComplete={handleCompleteTask}
            onDelete={handleDeleteTask}
            onTaskClick={handleTaskClick}
          />
        )}
      </main>

      {/* Modals */}
      {showTaskForm && (
        <TaskForm
          onSubmit={async (data) => {
            if ('id' in data) {
              await updateTask(data)
            } else {
              await createTask(data)
            }
          }}
          onClose={() => setShowTaskForm(false)}
          onCreateSubtasks={async (subtasks) => {
            for (const title of subtasks) {
              await createTask({ title })
            }
          }}
        />
      )}

      {selectedTask && (
        <TaskDetail
          task={selectedTask}
          subtasks={subtasks}
          onClose={() => setSelectedTask(null)}
          onUpdate={async (data) => {
            await updateTask(data)
            // Refresh selected task
            const updated = tasks.find(t => t.id === data.id)
            if (updated) setSelectedTask(updated)
          }}
          onDelete={async (id) => {
            await deleteTask(id)
            setSelectedTask(null)
          }}
          onCreateSubtask={handleCreateSubtask}
        />
      )}

      {showSettings && (
        <SettingsPanel onClose={() => setShowSettings(false)} />
      )}

      {/* In-app notifications */}
      {notifications.map((notification, index) => (
        <div
          key={notification.task.id}
          style={{ top: `${16 + index * 140}px` }}
          className="fixed right-4 z-50"
        >
          <NotificationPopup
            task={notification.task}
            config={notification.config}
            onDismiss={() => handleNotificationDismiss(notification.task.id)}
            onComplete={() => handleNotificationComplete(notification.task)}
            onSnooze={(minutes) => handleNotificationSnooze(notification.task, minutes)}
          />
        </div>
      ))}
    </div>
  )
}
