/**
 * Voice Functions
 * Text-to-speech and voice control
 */

import { FunctionDefinition } from '../types/ai.types.js';
import { FunctionResult } from '../types/functions.types.js';
import { tts } from '../utils/tts.js';
import logger from '../utils/logger.js';

/**
 * Create voice control functions
 */
export function createVoiceFunctions(): FunctionDefinition[] {
  return [
    {
      schema: {
        name: 'speak',
        description: 'Speak text out loud using text-to-speech. Use when user asks AI to "say it", "speak", "read aloud", or wants voice output.',
        parameters: {
          type: 'object',
          properties: {
            text: {
              type: 'string',
              description: 'Text to speak',
            },
            speed: {
              type: 'number',
              description: 'Speech speed (0.1 to 10, default 1.0)',
              minimum: 0.1,
              maximum: 10,
            },
          },
          required: ['text'],
        },
      },
      handler: async (args: { text: string; speed?: number }): Promise<FunctionResult> => {
        try {
          logger.info('Speaking text via TTS...');
          await tts.speak(args.text, { speed: args.speed });

          return {
            success: true,
            data: { text: args.text, speed: args.speed },
            message: `🔊 Spoke: "${args.text.substring(0, 50)}${args.text.length > 50 ? '...' : ''}"`,
          };
        } catch (error: any) {
          logger.error('TTS failed:', error);
          return {
            success: false,
            error: error.message,
            message: '❌ Text-to-speech failed. Make sure say.js dependencies are installed.',
          };
        }
      },
    },

    {
      schema: {
        name: 'stop_speaking',
        description: 'Stop current text-to-speech playback',
        parameters: {
          type: 'object',
          properties: {},
        },
      },
      handler: async (): Promise<FunctionResult> => {
        try {
          tts.stop();
          return {
            success: true,
            message: '🔇 Stopped speaking',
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
        name: 'toggle_voice',
        description: 'Enable or disable text-to-speech',
        parameters: {
          type: 'object',
          properties: {
            enabled: {
              type: 'boolean',
              description: 'Enable (true) or disable (false) TTS',
            },
          },
          required: ['enabled'],
        },
      },
      handler: async (args: { enabled: boolean }): Promise<FunctionResult> => {
        try {
          if (args.enabled) {
            tts.enable();
            return {
              success: true,
              message: '🔊 Voice output enabled',
            };
          } else {
            tts.disable();
            return {
              success: true,
              message: '🔇 Voice output disabled',
            };
          }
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
        name: 'list_voices',
        description: 'List available TTS voices',
        parameters: {
          type: 'object',
          properties: {},
        },
      },
      handler: async (): Promise<FunctionResult> => {
        try {
          const voices = await tts.getInstalledVoices();

          if (!voices || voices.length === 0) {
            return {
              success: false,
              message: 'No voices available',
            };
          }

          return {
            success: true,
            data: { voices, count: voices.length },
            message: `🎤 Found ${voices.length} voices: ${voices.slice(0, 5).join(', ')}${voices.length > 5 ? '...' : ''}`,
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
        name: 'set_voice',
        description: 'Set the TTS voice to use',
        parameters: {
          type: 'object',
          properties: {
            voice: {
              type: 'string',
              description: 'Voice name (use list_voices to see available options)',
            },
          },
          required: ['voice'],
        },
      },
      handler: async (args: { voice: string }): Promise<FunctionResult> => {
        try {
          tts.setVoice(args.voice);
          return {
            success: true,
            data: { voice: args.voice },
            message: `🎤 Voice set to: ${args.voice}`,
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
