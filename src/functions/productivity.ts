/**
 * Productivity Functions
 * Tasks, habits, and notes management
 */

import { v4 as uuidv4 } from 'uuid';
import { FunctionDefinition } from '../types/ai.types.js';
import {
  TaskCreateParams,
  TaskUpdateParams,
  HabitCreateParams,
  HabitLogParams,
  NoteCreateParams,
  FunctionResult,
} from '../types/functions.types.js';
import { Memory } from '../ai/Memory.js';
import { Task, Habit, Note } from '../types/memory.types.js';

/**
 * Create productivity functions for a memory instance
 */
export function createProductivityFunctions(memory: Memory): FunctionDefinition[] {
  return [
    // ===== TASKS =====
    {
      schema: {
        name: 'create_task',
        description: 'Create a new task with title, description, priority, and optional due date',
        parameters: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Task title (brief, actionable)',
            },
            description: {
              type: 'string',
              description: 'Detailed task description (optional)',
            },
            priority: {
              type: 'string',
              enum: ['low', 'medium', 'high'],
              description: 'Task priority level',
            },
            dueDate: {
              type: 'string',
              description: 'Due date in ISO format (YYYY-MM-DD)',
            },
            tags: {
              type: 'array',
              items: { type: 'string' },
              description: 'Task tags for organization',
            },
          },
          required: ['title'],
        },
      },
      handler: async (args: TaskCreateParams): Promise<FunctionResult> => {
        const taskId = `task_${uuidv4().substring(0, 8)}`;
        const now = new Date().toISOString();

        const task: Task = {
          id: taskId,
          title: args.title,
          description: args.description,
          status: 'pending',
          priority: args.priority || 'medium',
          dueDate: args.dueDate ? new Date(args.dueDate) : undefined,
          createdAt: new Date(now),
          tags: args.tags,
        };

        // Store in database (using metadata approach for now)
        memory.setPreference(`task:${taskId}`, JSON.stringify(task), 'tasks');

        return {
          success: true,
          data: task,
          message: `✅ Task created: "${args.title}" (ID: ${taskId})`,
        };
      },
    },

    {
      schema: {
        name: 'list_tasks',
        description: 'List all tasks, optionally filtered by status',
        parameters: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              enum: ['pending', 'in_progress', 'completed', 'cancelled'],
              description: 'Filter tasks by status',
            },
            priority: {
              type: 'string',
              enum: ['low', 'medium', 'high'],
              description: 'Filter tasks by priority',
            },
          },
        },
      },
      handler: async (args: { status?: string; priority?: string }): Promise<FunctionResult> => {
        // Note: This is a simplified implementation
        // In production, you'd query the tasks table properly
        return {
          success: true,
          data: [],
          message: 'Tasks listed (implementation pending)',
        };
      },
    },

    {
      schema: {
        name: 'complete_task',
        description: 'Mark a task as completed',
        parameters: {
          type: 'object',
          properties: {
            taskId: {
              type: 'string',
              description: 'Task ID to complete',
            },
          },
          required: ['taskId'],
        },
      },
      handler: async (args: { taskId: string }): Promise<FunctionResult> => {
        const taskData = memory.getPreference(`task:${args.taskId}`);

        if (!taskData) {
          return {
            success: false,
            error: `Task not found: ${args.taskId}`,
          };
        }

        const task = JSON.parse(taskData);
        task.status = 'completed';
        task.completedAt = new Date().toISOString();

        memory.setPreference(`task:${args.taskId}`, JSON.stringify(task), 'tasks');

        return {
          success: true,
          data: task,
          message: `✅ Task completed: "${task.title}"`,
        };
      },
    },

    // ===== HABITS =====
    {
      schema: {
        name: 'create_habit',
        description: 'Create a new habit to track',
        parameters: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: 'Habit name (e.g., "Exercise", "Read")',
            },
            description: {
              type: 'string',
              description: 'Detailed description of the habit',
            },
            frequency: {
              type: 'string',
              enum: ['daily', 'weekly', 'monthly'],
              description: 'How often to perform this habit',
            },
          },
          required: ['name'],
        },
      },
      handler: async (args: HabitCreateParams): Promise<FunctionResult> => {
        const habitId = `habit_${uuidv4().substring(0, 8)}`;
        const now = new Date().toISOString();

        const habit: Habit = {
          id: habitId,
          name: args.name,
          description: args.description,
          frequency: args.frequency || 'daily',
          streak: 0,
          createdAt: new Date(now),
          active: true,
        };

        memory.setPreference(`habit:${habitId}`, JSON.stringify(habit), 'habits');

        return {
          success: true,
          data: habit,
          message: `✅ Habit created: "${args.name}" (${args.frequency || 'daily'})`,
        };
      },
    },

    {
      schema: {
        name: 'log_habit',
        description: 'Log a habit completion for today',
        parameters: {
          type: 'object',
          properties: {
            habitId: {
              type: 'string',
              description: 'Habit ID to log',
            },
            completed: {
              type: 'boolean',
              description: 'Whether the habit was completed',
            },
          },
          required: ['habitId', 'completed'],
        },
      },
      handler: async (args: HabitLogParams): Promise<FunctionResult> => {
        const habitData = memory.getPreference(`habit:${args.habitId}`);

        if (!habitData) {
          return {
            success: false,
            error: `Habit not found: ${args.habitId}`,
          };
        }

        const habit = JSON.parse(habitData);

        if (args.completed) {
          habit.streak = (habit.streak || 0) + 1;
          habit.lastCompleted = new Date().toISOString();

          memory.setPreference(`habit:${args.habitId}`, JSON.stringify(habit), 'habits');

          return {
            success: true,
            data: habit,
            message: `✅ Habit logged: "${habit.name}" - Streak: ${habit.streak} 🔥`,
          };
        } else {
          habit.streak = 0;
          memory.setPreference(`habit:${args.habitId}`, JSON.stringify(habit), 'habits');

          return {
            success: true,
            data: habit,
            message: `Habit reset: "${habit.name}" - Streak broken`,
          };
        }
      },
    },

    // ===== NOTES =====
    {
      schema: {
        name: 'create_note',
        description: 'Create a new note',
        parameters: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Note title',
            },
            content: {
              type: 'string',
              description: 'Note content (markdown supported)',
            },
            tags: {
              type: 'array',
              items: { type: 'string' },
              description: 'Note tags for organization',
            },
          },
          required: ['title', 'content'],
        },
      },
      handler: async (args: NoteCreateParams): Promise<FunctionResult> => {
        const noteId = `note_${uuidv4().substring(0, 8)}`;
        const now = new Date().toISOString();

        const note: Note = {
          id: noteId,
          title: args.title,
          content: args.content,
          tags: args.tags,
          createdAt: new Date(now),
          updatedAt: new Date(now),
        };

        memory.setPreference(`note:${noteId}`, JSON.stringify(note), 'notes');

        return {
          success: true,
          data: note,
          message: `✅ Note created: "${args.title}"`,
        };
      },
    },
  ];
}
