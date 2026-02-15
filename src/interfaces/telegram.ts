#!/usr/bin/env node
/**
 * Telegram Bot Interface
 * Primary interface for AI Assistant via Telegram
 */

import { Telegraf, Context } from 'telegraf';
import { message } from 'telegraf/filters';
import { AICoordinator } from '../core/AICoordinator.js';
import logger from '../utils/logger.js';
import dotenv from 'dotenv';

dotenv.config();

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

if (!BOT_TOKEN) {
  console.error('❌ Error: TELEGRAM_BOT_TOKEN not found in environment variables');
  console.error('Please set TELEGRAM_BOT_TOKEN in your .env file');
  process.exit(1);
}

class TelegramBot {
  private bot: Telegraf;
  private sessions: Map<number, AICoordinator> = new Map();

  constructor(token: string) {
    this.bot = new Telegraf(token);
    this.setupHandlers();
    this.setupErrorHandling();
  }

  /**
   * Setup command and message handlers
   */
  private setupHandlers(): void {
    // Start command
    this.bot.command('start', async (ctx) => {
      await ctx.reply(
        `👋 Welcome to AI Assistant!\n\n` +
        `I'm your intelligent companion powered by advanced AI. I can help you with:\n\n` +
        `📝 Task management\n` +
        `🎯 Habit tracking\n` +
        `📚 Note-taking\n` +
        `🔧 Git operations\n` +
        `💡 Code review\n` +
        `🤔 General questions\n\n` +
        `Just send me a message to get started!\n\n` +
        `Commands:\n` +
        `/start - Show this message\n` +
        `/status - View AI status\n` +
        `/reset - Reset current session\n` +
        `/help - Show help`,
        { parse_mode: 'Markdown' }
      );

      // Initialize session for this user
      this.getOrCreateSession(ctx.from.id);
    });

    // Help command
    this.bot.command('help', async (ctx) => {
      await ctx.reply(
        `*AI Assistant Help*\n\n` +
        `*Commands:*\n` +
        `/start - Initialize the bot\n` +
        `/status - View AI status (mood, memory, etc.)\n` +
        `/reset - Reset current session\n` +
        `/help - Show this help\n\n` +
        `*Features:*\n` +
        `• Natural conversation with advanced AI\n` +
        `• Task and habit management\n` +
        `• Code review and analysis\n` +
        `• Git command execution\n` +
        `• Persistent memory across sessions\n` +
        `• Dynamic personality that adapts\n\n` +
        `*Usage:*\n` +
        `Just send me a text message and I'll help you!`,
        { parse_mode: 'Markdown' }
      );
    });

    // Status command
    this.bot.command('status', async (ctx) => {
      const ai = this.getOrCreateSession(ctx.from.id);
      const status = ai.getStatus();

      await ctx.reply(
        `📊 *AI Assistant Status*\n\n` +
        `👤 User: ${status.userId}\n` +
        `😊 Mood: ${status.mood}\n` +
        `⚡ Energy: ${status.energy}/100\n` +
        `💛 Happiness: ${status.happiness}/100\n` +
        `💬 Conversations: ${status.conversationCount}\n` +
        `⏱ Session Uptime: ${status.uptime} minutes\n` +
        `🔧 Functions: ${status.activeFunctions.length} available`,
        { parse_mode: 'Markdown' }
      );
    });

    // Reset command
    this.bot.command('reset', async (ctx) => {
      const ai = this.getOrCreateSession(ctx.from.id);
      ai.resetSession();
      await ctx.reply('✅ Session reset! Starting fresh.');
    });

    // Handle text messages
    this.bot.on(message('text'), async (ctx) => {
      const userId = ctx.from.id;
      const text = ctx.message.text;

      // Skip if it's a command
      if (text.startsWith('/')) return;

      try {
        // Show typing indicator
        await ctx.sendChatAction('typing');

        // Get or create AI session for this user
        const ai = this.getOrCreateSession(userId);

        // Process message
        const response = await ai.processMessage(text);

        // Send response
        await ctx.reply(response);
      } catch (error: any) {
        logger.error('Error processing message:', error);
        await ctx.reply(
          `❌ Sorry, I encountered an error processing your message: ${error.message}\n\n` +
          `Please try again or use /reset to start a new session.`
        );
      }
    });

    // Handle photos (vision support)
    this.bot.on(message('photo'), async (ctx) => {
      await ctx.reply(
        `📷 Photo received! Vision support is coming soon.\n\n` +
        `For now, please send text messages or use the caption to describe what you need help with.`
      );
    });

    // Handle voice messages
    this.bot.on(message('voice'), async (ctx) => {
      await ctx.reply(
        `🎤 Voice message received! Voice transcription is coming soon.\n\n` +
        `For now, please send text messages.`
      );
    });
  }

  /**
   * Setup error handling
   */
  private setupErrorHandling(): void {
    this.bot.catch((error: any, ctx: Context) => {
      logger.error('Telegram bot error:', error);
      ctx.reply('❌ An error occurred. Please try again later.');
    });

    process.once('SIGINT', () => this.shutdown('SIGINT'));
    process.once('SIGTERM', () => this.shutdown('SIGTERM'));
  }

  /**
   * Get or create AI session for user
   */
  private getOrCreateSession(userId: number): AICoordinator {
    if (!this.sessions.has(userId)) {
      const ai = new AICoordinator({
        userId: `telegram_${userId}`,
        language: 'es-MX',
      });
      this.sessions.set(userId, ai);
      logger.info(`New session created for user: telegram_${userId}`);
    }

    return this.sessions.get(userId)!;
  }

  /**
   * Start the bot
   */
  async start(): Promise<void> {
    try {
      await this.bot.launch();
      logger.info('🤖 Telegram bot started successfully');
      console.log('🤖 Telegram bot is running...');
      console.log('Press Ctrl+C to stop');
    } catch (error) {
      logger.error('Failed to start Telegram bot:', error);
      throw error;
    }
  }

  /**
   * Shutdown gracefully
   */
  private async shutdown(signal: string): Promise<void> {
    logger.info(`Received ${signal}, shutting down...`);

    // Shutdown all AI sessions
    for (const [userId, ai] of this.sessions) {
      ai.shutdown();
      logger.info(`Shut down session for user: ${userId}`);
    }

    // Stop the bot
    this.bot.stop(signal);

    console.log('\nGoodbye! 👋');
    process.exit(0);
  }
}

// Start the bot
const bot = new TelegramBot(BOT_TOKEN);
bot.start().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
