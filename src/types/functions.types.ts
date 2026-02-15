/**
 * Function calling types
 */

export interface FunctionResult {
  success: boolean;
  data?: any;
  error?: string;
  message?: string;
}

export interface TaskCreateParams {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  tags?: string[];
}

export interface TaskUpdateParams {
  taskId: string;
  title?: string;
  description?: string;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority?: 'low' | 'medium' | 'high';
  dueDate?: string;
  tags?: string[];
}

export interface HabitCreateParams {
  name: string;
  description?: string;
  frequency: 'daily' | 'weekly' | 'monthly';
}

export interface HabitLogParams {
  habitId: string;
  completed: boolean;
  date?: string;
}

export interface NoteCreateParams {
  title: string;
  content: string;
  tags?: string[];
}

export interface GitCommandParams {
  command: 'status' | 'log' | 'diff' | 'branch';
  args?: string[];
  directory?: string;
}

export interface ShellCommandParams {
  command: string;
  directory?: string;
  timeout?: number;
}

export interface CodeSearchParams {
  query: string;
  filePattern?: string;
  directory?: string;
  caseSensitive?: boolean;
}

export interface CodeReviewParams {
  filePath: string;
  focusAreas?: string[];
}

export interface FileAnalysisParams {
  filePath: string;
  analysisType: 'structure' | 'complexity' | 'dependencies' | 'security';
}
