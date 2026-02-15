/**
 * Digital Life Functions
 * OS automation, system control, and life management
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import { platform } from 'os';
import { FunctionDefinition } from '../types/ai.types.js';
import { FunctionResult } from '../types/functions.types.js';
import logger from '../utils/logger.js';

const execAsync = promisify(exec);

/**
 * Create digital life automation functions
 */
export function createDigitalLifeFunctions(): FunctionDefinition[] {
  return [
    // ===== APPLICATION CONTROL =====
    {
      schema: {
        name: 'open_application',
        description: 'Open an application on the system (Chrome, VSCode, Spotify, Slack, etc.)',
        parameters: {
          type: 'object',
          properties: {
            appName: {
              type: 'string',
              description: 'Application name (e.g., "chrome", "vscode", "spotify", "slack")',
            },
          },
          required: ['appName'],
        },
      },
      handler: async (args: { appName: string }): Promise<FunctionResult> => {
        try {
          const system = platform();
          const appName = args.appName.toLowerCase();

          // Common application mappings
          const appMappings: Record<string, Record<string, string>> = {
            darwin: {
              // macOS
              chrome: 'Google Chrome',
              firefox: 'Firefox',
              safari: 'Safari',
              vscode: 'Visual Studio Code',
              code: 'Visual Studio Code',
              spotify: 'Spotify',
              slack: 'Slack',
              discord: 'Discord',
              notes: 'Notes',
              calendar: 'Calendar',
              mail: 'Mail',
              messages: 'Messages',
              finder: 'Finder',
              terminal: 'Terminal',
              iterm: 'iTerm',
              notion: 'Notion',
              obsidian: 'Obsidian',
              photoshop: 'Adobe Photoshop 2024',
              illustrator: 'Adobe Illustrator 2024',
            },
            win32: {
              // Windows
              chrome: 'chrome',
              firefox: 'firefox',
              vscode: 'code',
              notepad: 'notepad',
              explorer: 'explorer',
            },
            linux: {
              // Linux
              chrome: 'google-chrome',
              firefox: 'firefox',
              vscode: 'code',
            },
          };

          const appToOpen = appMappings[system]?.[appName] || args.appName;

          if (system === 'darwin') {
            await execAsync(`open -a "${appToOpen}"`);
          } else if (system === 'win32') {
            await execAsync(`start ${appToOpen}`);
          } else if (system === 'linux') {
            await execAsync(appToOpen);
          }

          logger.info(`Opened application: ${appToOpen}`);

          return {
            success: true,
            data: { application: appToOpen, system },
            message: `✅ Opened ${appToOpen}`,
          };
        } catch (error: any) {
          logger.error('Failed to open application:', error);
          return {
            success: false,
            error: error.message,
            message: `❌ Failed to open ${args.appName}. Make sure it's installed.`,
          };
        }
      },
    },

    // ===== SYSTEM VOLUME CONTROL =====
    {
      schema: {
        name: 'set_volume',
        description: 'Set system volume level (0-100)',
        parameters: {
          type: 'object',
          properties: {
            level: {
              type: 'number',
              description: 'Volume level (0-100)',
              minimum: 0,
              maximum: 100,
            },
          },
          required: ['level'],
        },
      },
      handler: async (args: { level: number }): Promise<FunctionResult> => {
        try {
          const level = Math.max(0, Math.min(100, args.level));
          const system = platform();

          if (system === 'darwin') {
            // macOS
            await execAsync(`osascript -e "set volume output volume ${level}"`);
          } else if (system === 'linux') {
            // Linux
            await execAsync(`amixer set Master ${level}%`);
          } else if (system === 'win32') {
            // Windows - requires nircmd or similar
            logger.warn('Volume control on Windows requires additional tools (nircmd)');
            return {
              success: false,
              error: 'Windows volume control requires nircmd utility',
            };
          }

          logger.info(`Volume set to ${level}%`);

          return {
            success: true,
            data: { level },
            message: `🔊 Volume set to ${level}%`,
          };
        } catch (error: any) {
          logger.error('Failed to set volume:', error);
          return {
            success: false,
            error: error.message,
          };
        }
      },
    },

    // ===== SYSTEM INFORMATION =====
    {
      schema: {
        name: 'get_system_info',
        description: 'Get system information (CPU, memory, disk, battery)',
        parameters: {
          type: 'object',
          properties: {},
        },
      },
      handler: async (): Promise<FunctionResult> => {
        try {
          // Use systeminformation library if available, otherwise use basic OS info
          const os = await import('os');

          const totalMem = os.totalmem();
          const freeMem = os.freemem();
          const usedMem = totalMem - freeMem;
          const memPercent = (usedMem / totalMem) * 100;

          const cpus = os.cpus();
          const systemInfo = {
            platform: os.platform(),
            arch: os.arch(),
            hostname: os.hostname(),
            uptime: Math.floor(os.uptime() / 60), // minutes
            cpu: {
              model: cpus[0]?.model || 'Unknown',
              cores: cpus.length,
              speed: cpus[0]?.speed || 0,
            },
            memory: {
              total: Math.round(totalMem / (1024 ** 3) * 10) / 10, // GB
              free: Math.round(freeMem / (1024 ** 3) * 10) / 10, // GB
              used: Math.round(usedMem / (1024 ** 3) * 10) / 10, // GB
              percent: Math.round(memPercent),
            },
          };

          logger.info('System info retrieved');

          return {
            success: true,
            data: systemInfo,
            message: `💻 System: ${systemInfo.platform} | RAM: ${systemInfo.memory.free}GB free (${systemInfo.memory.percent}% used) | CPU: ${systemInfo.cpu.cores} cores`,
          };
        } catch (error: any) {
          logger.error('Failed to get system info:', error);
          return {
            success: false,
            error: error.message,
          };
        }
      },
    },

    // ===== URL OPERATIONS =====
    {
      schema: {
        name: 'open_url',
        description: 'Open a URL in the default browser',
        parameters: {
          type: 'object',
          properties: {
            url: {
              type: 'string',
              description: 'URL to open (e.g., "https://github.com")',
            },
          },
          required: ['url'],
        },
      },
      handler: async (args: { url: string }): Promise<FunctionResult> => {
        try {
          let url = args.url;

          // Add https:// if no protocol specified
          if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
          }

          const system = platform();

          if (system === 'darwin') {
            await execAsync(`open "${url}"`);
          } else if (system === 'win32') {
            await execAsync(`start "" "${url}"`);
          } else if (system === 'linux') {
            await execAsync(`xdg-open "${url}"`);
          }

          logger.info(`Opened URL: ${url}`);

          return {
            success: true,
            data: { url },
            message: `🌐 Opened ${url}`,
          };
        } catch (error: any) {
          logger.error('Failed to open URL:', error);
          return {
            success: false,
            error: error.message,
          };
        }
      },
    },

    // ===== WEB SEARCH =====
    {
      schema: {
        name: 'search_web',
        description: 'Search the web using default browser',
        parameters: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Search query',
            },
            engine: {
              type: 'string',
              enum: ['google', 'bing', 'duckduckgo'],
              description: 'Search engine to use (default: google)',
            },
          },
          required: ['query'],
        },
      },
      handler: async (args: { query: string; engine?: string }): Promise<FunctionResult> => {
        try {
          const engine = args.engine || 'google';
          const encodedQuery = encodeURIComponent(args.query);

          const searchUrls: Record<string, string> = {
            google: `https://www.google.com/search?q=${encodedQuery}`,
            bing: `https://www.bing.com/search?q=${encodedQuery}`,
            duckduckgo: `https://duckduckgo.com/?q=${encodedQuery}`,
          };

          const url = searchUrls[engine];
          const system = platform();

          if (system === 'darwin') {
            await execAsync(`open "${url}"`);
          } else if (system === 'win32') {
            await execAsync(`start "" "${url}"`);
          } else if (system === 'linux') {
            await execAsync(`xdg-open "${url}"`);
          }

          logger.info(`Web search: ${args.query} (${engine})`);

          return {
            success: true,
            data: { query: args.query, engine, url },
            message: `🔍 Searching ${engine} for "${args.query}"`,
          };
        } catch (error: any) {
          logger.error('Failed to search web:', error);
          return {
            success: false,
            error: error.message,
          };
        }
      },
    },

    // ===== NOTIFICATIONS =====
    {
      schema: {
        name: 'send_notification',
        description: 'Send a system notification',
        parameters: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Notification title',
            },
            message: {
              type: 'string',
              description: 'Notification message',
            },
          },
          required: ['title', 'message'],
        },
      },
      handler: async (args: { title: string; message: string }): Promise<FunctionResult> => {
        try {
          const system = platform();

          if (system === 'darwin') {
            // macOS
            const script = `display notification "${args.message}" with title "${args.title}"`;
            await execAsync(`osascript -e '${script}'`);
          } else if (system === 'linux') {
            // Linux - requires notify-send
            await execAsync(`notify-send "${args.title}" "${args.message}"`);
          } else if (system === 'win32') {
            // Windows - requires PowerShell
            logger.warn('Windows notifications require PowerShell or custom implementation');
          }

          logger.info(`Notification sent: ${args.title}`);

          return {
            success: true,
            data: { title: args.title, message: args.message },
            message: `🔔 Notification sent: ${args.title}`,
          };
        } catch (error: any) {
          logger.error('Failed to send notification:', error);
          return {
            success: false,
            error: error.message,
          };
        }
      },
    },

    // ===== CLIPBOARD OPERATIONS =====
    {
      schema: {
        name: 'clipboard_copy',
        description: 'Copy text to clipboard',
        parameters: {
          type: 'object',
          properties: {
            text: {
              type: 'string',
              description: 'Text to copy to clipboard',
            },
          },
          required: ['text'],
        },
      },
      handler: async (args: { text: string }): Promise<FunctionResult> => {
        try {
          const system = platform();

          if (system === 'darwin') {
            // macOS
            await execAsync(`echo "${args.text}" | pbcopy`);
          } else if (system === 'linux') {
            // Linux - requires xclip
            await execAsync(`echo "${args.text}" | xclip -selection clipboard`);
          } else if (system === 'win32') {
            // Windows
            await execAsync(`echo ${args.text} | clip`);
          }

          logger.info('Text copied to clipboard');

          return {
            success: true,
            data: { text: args.text },
            message: `📋 Copied to clipboard`,
          };
        } catch (error: any) {
          logger.error('Failed to copy to clipboard:', error);
          return {
            success: false,
            error: error.message,
          };
        }
      },
    },
  ];
}
