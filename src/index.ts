#!/usr/bin/env node
/**
 * AI Assistant - Main Entry Point
 * Routes to different interfaces (CLI, Telegram, API)
 */

import { Command } from 'commander';

const program = new Command();

program
  .name('ai-assistant')
  .description('Headless AI Assistant with RAG memory and function calling')
  .version('1.0.0');

program
  .command('cli')
  .description('Start CLI chat interface')
  .action(async () => {
    await import('./interfaces/cli.js');
  });

program
  .command('telegram')
  .description('Start Telegram bot')
  .action(async () => {
    await import('./interfaces/telegram.js');
  });

program
  .command('api')
  .description('Start REST API server')
  .action(async () => {
    await import('./interfaces/api.js');
  });

program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
