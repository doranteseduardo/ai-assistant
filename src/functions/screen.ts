/**
 * Screen Capture Functions
 * Allow AI to see and analyze the screen
 */

import { FunctionDefinition } from '../types/ai.types.js';
import { FunctionResult } from '../types/functions.types.js';
import { ScreenCapture } from '../utils/screen.js';
import logger from '../utils/logger.js';

/**
 * Create screen capture functions
 */
export function createScreenFunctions(): FunctionDefinition[] {
  const screenCapture = new ScreenCapture();

  return [
    {
      schema: {
        name: 'see_screen',
        description: 'Capture and analyze the current screen. Use this when the user asks "what do you see?", "look at my screen", "analyze this screenshot", or similar requests.',
        parameters: {
          type: 'object',
          properties: {
            display: {
              type: 'number',
              description: 'Display number to capture (0 for primary display)',
            },
            question: {
              type: 'string',
              description: 'Specific question about the screen (e.g., "what errors do you see?", "what is this code doing?")',
            },
          },
        },
      },
      handler: async (args: { display?: number; question?: string }): Promise<FunctionResult> => {
        try {
          logger.info('Capturing screen for analysis...');

          // Capture screen
          const base64Image = await screenCapture.captureForAI();

          // Return the image for the AI to analyze
          // The AICoordinator will handle sending this to the LLM with vision
          return {
            success: true,
            data: {
              image: base64Image,
              question: args.question || 'What do you see on the screen?',
              message: '📸 Screenshot captured! Analyzing...',
            },
            message: '📸 Screenshot captured successfully',
          };
        } catch (error: any) {
          logger.error('Screen capture failed:', error);
          return {
            success: false,
            error: error.message,
            message: `❌ Failed to capture screen: ${error.message}`,
          };
        }
      },
    },

    {
      schema: {
        name: 'list_displays',
        description: 'List available displays/monitors',
        parameters: {
          type: 'object',
          properties: {},
        },
      },
      handler: async (): Promise<FunctionResult> => {
        try {
          const count = await screenCapture.listDisplays();
          return {
            success: true,
            data: { displayCount: count },
            message: `Found ${count} display(s)`,
          };
        } catch (error: any) {
          return {
            success: false,
            error: error.message,
          };
        }
      },
    },
  ];
}
