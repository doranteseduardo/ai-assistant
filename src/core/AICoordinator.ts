/**
 * AI Coordinator - Central Intelligence System
 * Integrates all AI subsystems: memory, personality, functions, learning
 */

import { v4 as uuidv4 } from 'uuid';
import { Memory } from '../ai/Memory.js';
import { Personality } from '../ai/Personality.js';
import { ProactiveBehavior } from '../ai/ProactiveBehavior.js';
import { FunctionRegistry } from '../ai/FunctionRegistry.js';
import { LearningSystem } from '../ai/LearningSystem.js';
import { TaskPlanner } from '../ai/TaskPlanner.js';
import { CodeReviewer } from '../ai/CodeReviewer.js';
import { LLMClient } from './LLMClient.js';
import { AIConfig, ChatMessage, AIStatus } from '../types/ai.types.js';
import { loadConfig } from './Config.js';
import { createProductivityFunctions } from '../functions/productivity.js';
import { createAutomationFunctions } from '../functions/automation.js';
import { createScreenFunctions } from '../functions/screen.js';
import { createDigitalLifeFunctions } from '../functions/digital-life.js';
import { createVoiceFunctions } from '../functions/voice.js';
import logger from '../utils/logger.js';

export class AICoordinator {
  private userId: string;
  private memory: Memory;
  private personality: Personality;
  private proactive: ProactiveBehavior;
  private functions: FunctionRegistry;
  private learning: LearningSystem;
  private taskPlanner: TaskPlanner;
  private codeReviewer: CodeReviewer;
  private llm: LLMClient;
  private sessionId: string;
  private sessionStart: Date;

  constructor(config: AIConfig) {
    this.userId = config.userId;
    this.sessionId = uuidv4();
    this.sessionStart = new Date();

    // Load configuration
    const appConfig = loadConfig({ llm: config.llm });

    // Initialize subsystems
    this.memory = new Memory(this.userId);
    this.personality = new Personality(this.memory);
    this.proactive = new ProactiveBehavior(this.memory);
    this.learning = new LearningSystem(this.memory);
    this.taskPlanner = new TaskPlanner();
    this.codeReviewer = new CodeReviewer();

    // Initialize LLM client
    this.llm = new LLMClient(appConfig.llm);

    // Initialize function registry
    this.functions = new FunctionRegistry();
    this.registerFunctions();

    logger.info(`AI Coordinator initialized for user: ${this.userId}`);
  }

  /**
   * Register all available functions
   */
  private registerFunctions(): void {
    // Productivity functions (tasks, habits, notes)
    const productivityFuncs = createProductivityFunctions(this.memory);
    this.functions.registerMany(productivityFuncs);

    // Automation functions (git, shell commands)
    const automationFuncs = createAutomationFunctions();
    this.functions.registerMany(automationFuncs);

    // Screen capture functions (vision)
    try {
      const screenFuncs = createScreenFunctions();
      this.functions.registerMany(screenFuncs);
      logger.info('Screen capture functions registered');
    } catch (error) {
      logger.warn('Screen capture not available (install screenshot-desktop)');
    }

    // Digital life functions (OS automation)
    const digitalLifeFuncs = createDigitalLifeFunctions();
    this.functions.registerMany(digitalLifeFuncs);

    // Voice functions (TTS)
    try {
      const voiceFuncs = createVoiceFunctions();
      this.functions.registerMany(voiceFuncs);
      logger.info('Voice functions registered');
    } catch (error) {
      logger.warn('Voice functions not available (install say)');
    }

    logger.info(`Registered ${this.functions.listFunctions().length} functions`);
  }

  /**
   * Process user message through all AI systems
   */
  async processMessage(message: string, image?: string): Promise<string> {
    try {
      // Connect to LLM if not already connected
      if (!this.llm.isConnected()) {
        await this.llm.connect();
      }

      // Calculate session duration
      const sessionDuration = (new Date().getTime() - this.sessionStart.getTime()) / (1000 * 60);

      // Update personality based on context
      this.personality.updateFromContext({
        activityType: 'general',
        minutesElapsed: 0.1,
      });

      // Detect events from message (proactive behavior)
      const events = this.proactive.detectEvents(message);
      if (events.length > 0) {
        this.personality.updateFromContext({
          errorDetected: events.some(e => e.type === 'error'),
          success: events.some(e => e.type === 'success'),
        });
      }

      // Retrieve relevant context from memory (RAG)
      const relevantMemories = this.memory.searchConversations(message, 3);

      // Build conversation history
      const recentConversations = this.memory.getRecentConversations(10);
      const messages: ChatMessage[] = [
        {
          role: 'system',
          content: this.buildSystemPrompt(relevantMemories.length > 0),
        },
        ...recentConversations.map(conv => ({
          role: conv.role,
          content: conv.content,
        })),
        {
          role: 'user',
          content: message,
        },
      ];

      // Add relevant context if found
      if (relevantMemories.length > 0) {
        const contextStr = relevantMemories
          .map(m => `[Previous: ${m.conversation.content}]`)
          .join('\n');
        messages[messages.length - 1].content = `${contextStr}\n\n${message}`;
      }

      // Call LLM (with or without vision, with function calling)
      let response;
      if (image) {
        response = await this.llm.chatWithVision(messages, image, {
          functions: this.functions.getSchemas(),
        });
      } else {
        response = await this.llm.chat(messages, {
          functions: this.functions.getSchemas(),
        });
      }

      // Handle function calling
      let finalResponse = response.content;
      if (response.functionCall) {
        logger.info(`Function call requested: ${response.functionCall.name}`);

        const functionResult = await this.functions.execute(
          response.functionCall.name,
          response.functionCall.arguments
        );

        // Add function result to conversation and get final response
        if (functionResult.success) {
          // Special handling for screen capture - send image to vision
          if (functionResult.data?.image) {
            logger.info('Screen capture detected, using vision...');

            const visionMessages: ChatMessage[] = [
              ...messages,
              {
                role: 'user',
                content: functionResult.data.question || 'What do you see on the screen?',
              },
            ];

            const visionResponse = await this.llm.chatWithVision(
              visionMessages,
              functionResult.data.image
            );

            finalResponse = `📸 ${functionResult.data.message}\n\n${visionResponse.content}`;
          } else {
            // Regular function result
            const functionMessages: ChatMessage[] = [
              ...messages,
              {
                role: 'assistant',
                content: response.content || '',
                function_call: {
                  name: response.functionCall.name,
                  arguments: JSON.stringify(response.functionCall.arguments),
                },
              },
              {
                role: 'function',
                name: response.functionCall.name,
                content: JSON.stringify(functionResult),
              },
            ];

            const finalLLMResponse = await this.llm.chat(functionMessages);
            finalResponse = finalLLMResponse.content;
          }
        } else {
          finalResponse += `\n\nFunction execution failed: ${functionResult.error}`;
        }
      }

      // Store conversation in memory
      this.memory.addExchange(message, finalResponse, this.sessionId);

      // Record interaction in learning system
      this.learning.recordInteraction();

      // Check for proactive suggestions
      const suggestion = this.proactive.generateSuggestion({
        sessionDuration,
      });
      if (suggestion) {
        logger.info(`Proactive suggestion: ${suggestion}`);
      }

      return finalResponse;
    } catch (error: any) {
      logger.error('Error processing message:', error);
      return `I encountered an error processing your message: ${error.message}. Please try again.`;
    }
  }

  /**
   * Build enhanced system prompt with personality and context
   */
  private buildSystemPrompt(hasRelevantContext: boolean): string {
    const basePrompt = `You are a helpful AI assistant. You are knowledgeable, friendly, and precise. You can help with tasks, answer questions, and provide useful suggestions.`;

    // Enhance with personality
    const personalityPrompt = this.personality.generateSystemPrompt(basePrompt);

    // Add learned context
    const learnedContext = this.learning.getLearnedContext();
    if (learnedContext) {
      return `${personalityPrompt}\n\nLearned Preferences:\n${learnedContext}`;
    }

    return personalityPrompt;
  }

  /**
   * Get AI status
   */
  getStatus(): AIStatus {
    const personalityState = this.personality.getState();
    const stats = this.memory.getStats();
    const sessionDuration = (new Date().getTime() - this.sessionStart.getTime()) / (1000 * 60);

    return {
      userId: this.userId,
      mood: personalityState.mood,
      energy: personalityState.energy,
      happiness: personalityState.happiness,
      conversationCount: stats.totalConversations,
      memorySize: stats.totalConversations,
      activeFunctions: this.functions.listFunctions(),
      uptime: Math.round(sessionDuration),
    };
  }

  /**
   * Reset session
   */
  resetSession(): void {
    this.sessionId = uuidv4();
    this.sessionStart = new Date();
    this.personality.resetSession();
    logger.info('AI session reset');
  }

  /**
   * Shutdown and cleanup
   */
  shutdown(): void {
    this.memory.close();
    logger.info('AI Coordinator shutdown');
  }
}
