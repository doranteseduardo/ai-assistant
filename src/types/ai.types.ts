/**
 * Core AI types for the assistant system
 */

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'function';
  content: string;
  name?: string;
  function_call?: {
    name: string;
    arguments: string;
  };
}

export interface ChatResponse {
  content: string;
  functionCall?: {
    name: string;
    arguments: Record<string, any>;
  };
  finishReason: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface LLMConfig {
  baseURL: string;
  apiKey?: string;
  model: string;
  maxTokens: number;
  temperature: number;
}

export interface FunctionSchema {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, any>;
    required?: string[];
  };
}

export interface FunctionDefinition {
  schema: FunctionSchema;
  handler: (args: Record<string, any>) => Promise<any> | any;
}

export interface AIConfig {
  userId: string;
  llm?: Partial<LLMConfig>;
  language?: string;
  memoryLimit?: number;
}

export interface AIStatus {
  userId: string;
  mood: Mood;
  energy: number;
  happiness: number;
  conversationCount: number;
  memorySize: number;
  activeFunctions: string[];
  uptime: number;
}

export enum Mood {
  HAPPY = 'happy',
  ENERGETIC = 'energetic',
  FOCUSED = 'focused',
  CURIOUS = 'curious',
  HELPFUL = 'helpful',
  TIRED = 'tired',
  CONCERNED = 'concerned',
  THOUGHTFUL = 'thoughtful',
  PLAYFUL = 'playful',
  SERIOUS = 'serious',
  RELAXED = 'relaxed',
  EXCITED = 'excited',
  CALM = 'calm'
}

export interface PersonalityState {
  mood: Mood;
  energy: number;        // 0-100
  happiness: number;     // 0-100
  focus: number;         // 0-100
  lastUpdated: Date;
  traits: {
    helpfulness: number;
    creativity: number;
    precision: number;
    friendliness: number;
  };
}

export interface ProactiveEvent {
  type: 'error' | 'success' | 'pattern' | 'suggestion' | 'reminder';
  description: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface LearningPattern {
  type: string;
  description: string;
  frequency: number;
  confidence: number;
  lastSeen: Date;
  metadata?: Record<string, any>;
}
