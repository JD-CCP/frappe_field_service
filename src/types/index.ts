export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type RecurrenceType = 'daily' | 'weekly' | 'monthly' | null;
export type Priority = 1 | 2 | 3 | 4 | 5;

export interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  deadline: string | null;
  recurrence: RecurrenceType;
  recurrenceConfig: RecurrenceConfig | null;
  status: TaskStatus;
  parentId: string | null;
  createdAt: string;
  completedAt: string | null;
  snoozedUntil: string | null;
  aiSuggestedPriority: Priority | null;
}

export interface RecurrenceConfig {
  daysOfWeek?: number[];
  dayOfMonth?: number;
  time?: string;
}

export interface Reminder {
  id: string;
  taskId: string;
  scheduledAt: string;
  sentAt: string | null;
}

export interface Settings {
  autoStart: boolean;
  defaultView: 'daily' | 'kanban' | 'list';
  soundEnabled: boolean;
  ollamaModel: string;
  ollamaUrl: string;
  notificationFrequencyMultiplier: number;
}

export interface NudgeConfig {
  frequency: number;
  withSound: boolean;
  message: string;
}

export interface AIResponse {
  priority?: Priority;
  reasoning?: string;
  subtasks?: string[];
  reminderMessage?: string;
}

export interface TaskCreateInput {
  title: string;
  description?: string | null;
  priority?: Priority;
  deadline?: string | null;
  recurrence?: RecurrenceType;
  recurrenceConfig?: RecurrenceConfig | null;
  parentId?: string | null;
}

export interface TaskUpdateInput {
  id: string;
  title?: string;
  description?: string | null;
  priority?: Priority;
  deadline?: string | null;
  recurrence?: RecurrenceType;
  recurrenceConfig?: RecurrenceConfig | null;
  parentId?: string | null;
  status?: TaskStatus;
  snoozedUntil?: string | null;
  aiSuggestedPriority?: Priority | null;
}

export interface DashboardData {
  overdue: Task[];
  dueToday: Task[];
  recurring: Task[];
  upcoming: Task[];
}

export interface KanbanColumn {
  id: string;
  title: string;
  tasks: Task[];
}
