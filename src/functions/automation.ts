/**
 * Automation Functions
 * Git, shell commands, and system operations
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import { FunctionDefinition } from '../types/ai.types.js';
import { GitCommandParams, ShellCommandParams, FunctionResult } from '../types/functions.types.js';

const execAsync = promisify(exec);

/**
 * Create automation functions
 */
export function createAutomationFunctions(): FunctionDefinition[] {
  return [
    {
      schema: {
        name: 'git_status',
        description: 'Get the current git status of the repository',
        parameters: {
          type: 'object',
          properties: {
            directory: {
              type: 'string',
              description: 'Directory path (optional, defaults to current directory)',
            },
          },
        },
      },
      handler: async (args: { directory?: string }): Promise<FunctionResult> => {
        try {
          const cwd = args.directory || process.cwd();
          const { stdout, stderr } = await execAsync('git status', { cwd });

          return {
            success: true,
            data: { stdout, stderr },
            message: 'Git status retrieved',
          };
        } catch (error: any) {
          return {
            success: false,
            error: error.message,
          };
        }
      },
    },

    {
      schema: {
        name: 'git_log',
        description: 'Get recent git commit history',
        parameters: {
          type: 'object',
          properties: {
            limit: {
              type: 'number',
              description: 'Number of commits to retrieve (default: 10)',
            },
            directory: {
              type: 'string',
              description: 'Directory path (optional)',
            },
          },
        },
      },
      handler: async (args: { limit?: number; directory?: string }): Promise<FunctionResult> => {
        try {
          const cwd = args.directory || process.cwd();
          const limit = args.limit || 10;
          const { stdout } = await execAsync(`git log -${limit} --oneline`, { cwd });

          return {
            success: true,
            data: { commits: stdout.trim().split('\n') },
            message: `Retrieved ${limit} recent commits`,
          };
        } catch (error: any) {
          return {
            success: false,
            error: error.message,
          };
        }
      },
    },

    {
      schema: {
        name: 'run_command',
        description: 'Run a shell command (use with caution)',
        parameters: {
          type: 'object',
          properties: {
            command: {
              type: 'string',
              description: 'Shell command to execute',
            },
            directory: {
              type: 'string',
              description: 'Working directory (optional)',
            },
            timeout: {
              type: 'number',
              description: 'Timeout in milliseconds (default: 30000)',
            },
          },
          required: ['command'],
        },
      },
      handler: async (args: ShellCommandParams): Promise<FunctionResult> => {
        try {
          const cwd = args.directory || process.cwd();
          const timeout = args.timeout || 30000;

          const { stdout, stderr } = await execAsync(args.command, {
            cwd,
            timeout,
          });

          return {
            success: true,
            data: { stdout, stderr },
            message: `Command executed: ${args.command}`,
          };
        } catch (error: any) {
          return {
            success: false,
            error: error.message,
            message: `Failed to execute: ${args.command}`,
          };
        }
      },
    },
  ];
}
