/**
 * LLM Client - Integration with LM Studio / OpenAI API
 * Supports vision, function calling, and streaming
 */

import OpenAI from 'openai';
import type { ChatCompletionMessageParam, ChatCompletionTool } from 'openai/resources/chat/completions.js';
import { LLMConfig, ChatMessage, ChatResponse, FunctionSchema } from '../types/ai.types.js';
import logger from '../utils/logger.js';

export class LLMClient {
  private client: OpenAI;
  private config: LLMConfig;
  private connected: boolean = false;

  constructor(config: LLMConfig) {
    this.config = config;
    this.client = new OpenAI({
      apiKey: config.apiKey || 'not-needed',
      baseURL: config.baseURL,
      timeout: 30000, // 30 seconds
    });
  }

  /**
   * Test connection to LM Studio
   */
  async connect(): Promise<boolean> {
    try {
      const models = await this.client.models.list();

      if (!models.data || models.data.length === 0) {
        logger.warn('LM Studio is running but no models are loaded');
        return false;
      }

      this.connected = true;
      logger.info(`Connected to LM Studio (model: ${models.data[0].id})`);
      return true;
    } catch (error) {
      logger.error('Failed to connect to LM Studio:', error);
      this.connected = false;
      return false;
    }
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.connected;
  }

  /**
   * Chat completion (text only)
   */
  async chat(
    messages: ChatMessage[],
    options?: {
      functions?: FunctionSchema[];
      stream?: boolean;
    }
  ): Promise<ChatResponse> {
    if (!this.connected) {
      await this.connect();
    }

    try {
      const formattedMessages = this.formatMessages(messages);
      const tools = options?.functions ? this.formatFunctions(options.functions) : undefined;

      const completion = await this.client.chat.completions.create({
        model: this.config.model,
        messages: formattedMessages,
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
        tools,
        tool_choice: tools ? 'auto' : undefined,
        stream: false,
      });

      return this.parseResponse(completion);
    } catch (error) {
      logger.error('LLM chat error:', error);
      throw new Error(`LLM chat failed: ${error}`);
    }
  }

  /**
   * Chat completion with vision support (multimodal)
   */
  async chatWithVision(
    messages: ChatMessage[],
    imageBase64: string,
    options?: {
      functions?: FunctionSchema[];
    }
  ): Promise<ChatResponse> {
    if (!this.connected) {
      await this.connect();
    }

    try {
      const formattedMessages = this.formatMessagesWithVision(messages, imageBase64);
      const tools = options?.functions ? this.formatFunctions(options.functions) : undefined;

      logger.info('Sending message with vision to LLM');

      const completion = await this.client.chat.completions.create({
        model: this.config.model,
        messages: formattedMessages,
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
        tools,
        tool_choice: tools ? 'auto' : undefined,
        stream: false,
      });

      return this.parseResponse(completion);
    } catch (error) {
      logger.error('LLM vision chat error:', error);
      throw new Error(`LLM vision chat failed: ${error}`);
    }
  }

  /**
   * Streaming chat completion
   */
  async chatStream(
    messages: ChatMessage[],
    onChunk: (text: string) => void,
    options?: {
      functions?: FunctionSchema[];
    }
  ): Promise<ChatResponse> {
    if (!this.connected) {
      await this.connect();
    }

    try {
      const formattedMessages = this.formatMessages(messages);
      const tools = options?.functions ? this.formatFunctions(options.functions) : undefined;

      const stream = await this.client.chat.completions.create({
        model: this.config.model,
        messages: formattedMessages,
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
        tools,
        tool_choice: tools ? 'auto' : undefined,
        stream: true,
      });

      let fullContent = '';
      let functionCall: { name: string; arguments: string } | undefined;

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta;

        if (delta?.content) {
          fullContent += delta.content;
          onChunk(delta.content);
        }

        // Handle function calling in streaming
        if (delta?.tool_calls) {
          for (const toolCall of delta.tool_calls) {
            if (toolCall.function) {
              if (!functionCall) {
                functionCall = { name: toolCall.function.name || '', arguments: '' };
              }
              functionCall.arguments += toolCall.function.arguments || '';
            }
          }
        }
      }

      return {
        content: fullContent.trim(),
        functionCall: functionCall ? {
          name: functionCall.name,
          arguments: JSON.parse(functionCall.arguments),
        } : undefined,
        finishReason: 'stop',
      };
    } catch (error) {
      logger.error('LLM streaming chat error:', error);
      throw new Error(`LLM streaming chat failed: ${error}`);
    }
  }

  /**
   * Format messages for OpenAI API
   */
  private formatMessages(messages: ChatMessage[]): ChatCompletionMessageParam[] {
    return messages.map(msg => ({
      role: msg.role as 'system' | 'user' | 'assistant',
      content: msg.content,
      name: msg.name,
    }));
  }

  /**
   * Format messages with vision (add image to last user message)
   */
  private formatMessagesWithVision(
    messages: ChatMessage[],
    imageBase64: string
  ): ChatCompletionMessageParam[] {
    const formatted = this.formatMessages(messages);

    // Find the last user message and add the image
    for (let i = formatted.length - 1; i >= 0; i--) {
      if (formatted[i].role === 'user') {
        const originalContent = formatted[i].content as string;
        formatted[i].content = [
          {
            type: 'text' as const,
            text: originalContent,
          },
          {
            type: 'image_url' as const,
            image_url: {
              url: `data:image/jpeg;base64,${imageBase64}`,
            },
          },
        ];
        break;
      }
    }

    return formatted;
  }

  /**
   * Format functions for OpenAI tools format
   */
  private formatFunctions(functions: FunctionSchema[]): ChatCompletionTool[] {
    return functions.map(fn => ({
      type: 'function' as const,
      function: {
        name: fn.name,
        description: fn.description,
        parameters: fn.parameters,
      },
    }));
  }

  /**
   * Parse OpenAI response
   */
  private parseResponse(completion: any): ChatResponse {
    const choice = completion.choices[0];
    const message = choice?.message;

    if (!message) {
      throw new Error('No message in completion response');
    }

    // Check for function call
    let functionCall;
    if (message.tool_calls && message.tool_calls.length > 0) {
      const toolCall = message.tool_calls[0];
      functionCall = {
        name: toolCall.function.name,
        arguments: JSON.parse(toolCall.function.arguments),
      };
    }

    return {
      content: message.content || '',
      functionCall,
      finishReason: choice.finish_reason || 'stop',
      usage: completion.usage ? {
        promptTokens: completion.usage.prompt_tokens,
        completionTokens: completion.usage.completion_tokens,
        totalTokens: completion.usage.total_tokens,
      } : undefined,
    };
  }
}
