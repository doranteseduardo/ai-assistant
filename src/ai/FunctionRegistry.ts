/**
 * Function Calling System
 * Registry and execution of AI-callable functions
 */

import { FunctionDefinition, FunctionSchema } from '../types/ai.types.js';
import { FunctionResult } from '../types/functions.types.js';
import logger from '../utils/logger.js';

interface ExecutionLog {
  name: string;
  arguments: Record<string, any>;
  result: any;
  timestamp: Date;
  success: boolean;
  error?: string;
}

export class FunctionRegistry {
  private functions: Map<string, FunctionDefinition> = new Map();
  private executionLog: ExecutionLog[] = [];
  private readonly maxLogSize = 100;

  /**
   * Register a function
   */
  register(definition: FunctionDefinition): void {
    this.functions.set(definition.schema.name, definition);
    logger.info(`Function registered: ${definition.schema.name}`);
  }

  /**
   * Register multiple functions at once
   */
  registerMany(definitions: FunctionDefinition[]): void {
    for (const definition of definitions) {
      this.register(definition);
    }
  }

  /**
   * Get function schemas for LLM (OpenAI format)
   */
  getSchemas(): FunctionSchema[] {
    return Array.from(this.functions.values()).map(def => def.schema);
  }

  /**
   * Execute a function by name
   */
  async execute(name: string, args: Record<string, any>): Promise<FunctionResult> {
    const definition = this.functions.get(name);

    if (!definition) {
      const error = `Function not found: ${name}`;
      logger.error(error);
      return { success: false, error };
    }

    try {
      logger.info(`Executing function: ${name}`, args);

      const result = await definition.handler(args);

      // Log execution
      this.logExecution({
        name,
        arguments: args,
        result,
        timestamp: new Date(),
        success: true,
      });

      return {
        success: true,
        data: result,
        message: `Successfully executed ${name}`,
      };
    } catch (error: any) {
      const errorMessage = error.message || String(error);
      logger.error(`Function execution error (${name}):`, error);

      // Log failed execution
      this.logExecution({
        name,
        arguments: args,
        result: null,
        timestamp: new Date(),
        success: false,
        error: errorMessage,
      });

      return {
        success: false,
        error: errorMessage,
        message: `Failed to execute ${name}: ${errorMessage}`,
      };
    }
  }

  /**
   * Log function execution
   */
  private logExecution(log: ExecutionLog): void {
    this.executionLog.push(log);

    // Keep log size limited
    if (this.executionLog.length > this.maxLogSize) {
      this.executionLog.shift();
    }
  }

  /**
   * Get execution history
   */
  getExecutionHistory(limit: number = 10): ExecutionLog[] {
    return this.executionLog.slice(-limit);
  }

  /**
   * Get list of available function names
   */
  listFunctions(): string[] {
    return Array.from(this.functions.keys());
  }

  /**
   * Check if a function exists
   */
  hasFunction(name: string): boolean {
    return this.functions.has(name);
  }

  /**
   * Clear execution log
   */
  clearLog(): void {
    this.executionLog = [];
  }
}
