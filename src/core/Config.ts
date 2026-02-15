/**
 * Configuration Management
 * Handles LM Studio connection settings and model configuration
 */

import dotenv from 'dotenv';
import { LLMConfig } from '../types/ai.types.js';

dotenv.config();

export interface AppConfig {
  llm: LLMConfig;
  language: string;
  languageName: string;
  vision: {
    enabled: boolean;
    maxImageSize: number;
    imageQuality: number;
  };
  api: {
    port: number;
  };
  logging: {
    level: string;
  };
}

/**
 * Default configuration with GLM-4.6V-Flash optimized settings
 */
export const defaultConfig: AppConfig = {
  llm: {
    baseURL: process.env.LM_STUDIO_BASE_URL || 'http://localhost:1234/v1',
    apiKey: process.env.LM_STUDIO_API_KEY || 'not-needed',
    model: process.env.LM_STUDIO_MODEL || 'local-model',
    maxTokens: parseInt(process.env.LM_STUDIO_MAX_TOKENS || '500'),
    temperature: parseFloat(process.env.LM_STUDIO_TEMPERATURE || '0.8'),
  },
  language: process.env.DEFAULT_LANGUAGE || 'es-MX',
  languageName: process.env.DEFAULT_LANGUAGE_NAME || 'español mexicano',
  vision: {
    enabled: process.env.VISION_ENABLED !== 'false', // Default true
    maxImageSize: parseInt(process.env.MAX_IMAGE_SIZE || '1568'),
    imageQuality: parseInt(process.env.IMAGE_QUALITY || '85'),
  },
  api: {
    port: parseInt(process.env.API_PORT || '3000'),
  },
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

/**
 * Load configuration from environment variables
 */
export function loadConfig(overrides?: Partial<AppConfig>): AppConfig {
  return {
    ...defaultConfig,
    ...overrides,
    llm: {
      ...defaultConfig.llm,
      ...overrides?.llm,
    },
    vision: {
      ...defaultConfig.vision,
      ...overrides?.vision,
    },
    api: {
      ...defaultConfig.api,
      ...overrides?.api,
    },
    logging: {
      ...defaultConfig.logging,
      ...overrides?.logging,
    },
  };
}

/**
 * Test if LM Studio is accessible
 */
export async function testConnection(baseURL: string): Promise<boolean> {
  try {
    const healthURL = baseURL.replace('/v1', '') + '/health';
    const response = await fetch(healthURL, {
      method: 'GET',
      signal: AbortSignal.timeout(2000), // 2 second timeout
    });
    return response.ok;
  } catch (error) {
    return false;
  }
}
