#!/usr/bin/env node
/**
 * CLI Interface for AI Assistant
 * Simple command-line chat interface
 */

import * as readline from 'readline';
import { Command } from 'commander';
import { AICoordinator } from '../core/AICoordinator.js';
import logger from '../utils/logger.js';

const program = new Command();

program
  .name('ai-assistant')
  .description('AI Assistant CLI - Chat with your AI companion')
  .version('1.0.0')
  .option('-u, --user <id>', 'User ID', 'cli-user')
  .option('-l, --language <lang>', 'Language (es-MX, en-US)', 'es-MX')
  .parse(process.argv);

const options = program.opts();

class CLI {
  private ai: AICoordinator;
  private rl: readline.Interface;
  private running: boolean = true;

  constructor() {
    // Initialize AI Coordinator
    this.ai = new AICoordinator({
      userId: options.user,
      language: options.language,
    });

    // Create readline interface
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      prompt: '\nYou: ',
    });

    this.setupHandlers();
  }

  /**
   * Setup readline event handlers
   */
  private setupHandlers(): void {
    this.rl.on('line', async (line) => {
      const input = line.trim();

      if (!input) {
        this.rl.prompt();
        return;
      }

      // Handle special commands
      if (input.startsWith('/')) {
        await this.handleCommand(input);
        this.rl.prompt();
        return;
      }

      // Process message through AI
      try {
        const response = await this.ai.processMessage(input);
        console.log(`\nAI: ${response}`);
      } catch (error: any) {
        console.error(`\nError: ${error.message}`);
      }

      if (this.running) {
        this.rl.prompt();
      }
    });

    this.rl.on('close', () => {
      this.shutdown();
    });

    // Handle Ctrl+C gracefully
    this.rl.on('SIGINT', () => {
      console.log('\n\nGoodbye! 👋');
      this.shutdown();
    });
  }

  /**
   * Handle special commands
   */
  private async handleCommand(command: string): Promise<void> {
    const parts = command.slice(1).split(' ');
    const cmd = parts[0];
    const args = parts.slice(1);

    switch (cmd) {
      case 'help':
        this.showHelp();
        break;

      case 'status':
        this.showStatus();
        break;

      case 'clear':
        console.clear();
        console.log('💬 AI Assistant CLI - Chat resumed\n');
        break;

      case 'reset':
        this.ai.resetSession();
        console.log('✅ Session reset');
        break;

      case 'exit':
      case 'quit':
        console.log('\nGoodbye! 👋');
        this.shutdown();
        break;

      default:
        console.log(`Unknown command: ${cmd}. Type /help for available commands.`);
    }
  }

  /**
   * Show help message
   */
  private showHelp(): void {
    console.log(`
💬 AI Assistant CLI - Available Commands:

  /help       Show this help message
  /status     Show AI status (mood, memory, etc.)
  /clear      Clear the screen
  /reset      Reset the current session
  /exit       Exit the CLI

Tips:
  - Just type your message and press Enter to chat
  - The AI has access to functions like task management, git commands, etc.
  - Press Ctrl+C or type /exit to quit
`);
  }

  /**
   * Show AI status
   */
  private showStatus(): void {
    const status = this.ai.getStatus();

    console.log(`
📊 AI Assistant Status:

  User ID:          ${status.userId}
  Current Mood:     ${status.mood}
  Energy Level:     ${status.energy}/100
  Happiness:        ${status.happiness}/100
  Conversations:    ${status.conversationCount}
  Session Uptime:   ${status.uptime} minutes
  Functions:        ${status.activeFunctions.length} available
`);
  }

  /**
   * Start the CLI
   */
  start(): void {
    console.clear();
    console.log(`
╔══════════════════════════════════════════════════════╗
║                                                      ║
║          💬 AI Assistant CLI v1.0.0                  ║
║                                                      ║
║  Your intelligent companion for productivity,       ║
║  code review, task management, and more!             ║
║                                                      ║
╚══════════════════════════════════════════════════════╝

Type /help for available commands or start chatting!
Type /exit or press Ctrl+C to quit.
`);

    this.rl.prompt();
  }

  /**
   * Shutdown gracefully
   */
  private shutdown(): void {
    this.running = false;
    this.ai.shutdown();
    this.rl.close();
    process.exit(0);
  }
}

// Start the CLI
const cli = new CLI();
cli.start();
