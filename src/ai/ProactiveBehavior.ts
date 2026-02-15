/**
 * Proactive Behavior System
 * AI actively monitors, suggests, and helps without being asked
 */

import { ProactiveEvent } from '../types/ai.types.js';
import { Memory } from './Memory.js';
import logger from '../utils/logger.js';

export class ProactiveBehavior {
  private memory: Memory;
  private eventQueue: ProactiveEvent[] = [];
  private lastSuggestionTime?: Date;
  private readonly suggestionCooldown = 5 * 60 * 1000; // 5 minutes in ms
  private enabled: boolean = true;

  // Error patterns to detect
  private readonly errorPatterns: RegExp[] = [
    /Error|ERROR|Exception|EXCEPTION/,
    /Traceback/,
    /Failed|FAILED/,
    /SyntaxError|TypeError|ValueError|AttributeError/,
    /undefined|not defined/,
    /Cannot read property/,
    /NullPointerException/,
  ];

  // Success patterns to detect
  private readonly successPatterns: RegExp[] = [
    /(\d+) passed/,
    /All tests passed/,
    /Build successful/,
    /✓|✔|PASS/,
    /Success|SUCCESS/,
  ];

  constructor(memory: Memory) {
    this.memory = memory;
  }

  /**
   * Detect events from text (console output, error messages, etc.)
   */
  detectEvents(text: string): ProactiveEvent[] {
    const detectedEvents: ProactiveEvent[] = [];

    // Check for errors
    for (const pattern of this.errorPatterns) {
      if (pattern.test(text)) {
        const event: ProactiveEvent = {
          type: 'error',
          description: `Error detected: ${text.substring(0, 100)}...`,
          severity: 'high',
          timestamp: new Date(),
        };
        detectedEvents.push(event);
        this.eventQueue.push(event);
        break; // Only report first error pattern match
      }
    }

    // Check for successes
    for (const pattern of this.successPatterns) {
      if (pattern.test(text)) {
        const event: ProactiveEvent = {
          type: 'success',
          description: `Success detected: ${text.substring(0, 100)}...`,
          severity: 'low',
          timestamp: new Date(),
        };
        detectedEvents.push(event);
        this.eventQueue.push(event);
        break; // Only report first success pattern match
      }
    }

    // Store events in memory
    if (detectedEvents.length > 0) {
      for (const event of detectedEvents) {
        this.memory.addProjectEvent(event.type, event.description, event.severity);
      }
    }

    return detectedEvents;
  }

  /**
   * Check if it's appropriate to make a suggestion now
   */
  canSuggest(): boolean {
    if (!this.enabled) return false;

    if (!this.lastSuggestionTime) return true;

    const timeSince = new Date().getTime() - this.lastSuggestionTime.getTime();
    return timeSince >= this.suggestionCooldown;
  }

  /**
   * Record that a suggestion was made
   */
  recordSuggestion(): void {
    this.lastSuggestionTime = new Date();
  }

  /**
   * Get pending events from queue
   */
  getPendingEvents(): ProactiveEvent[] {
    const events = [...this.eventQueue];
    this.eventQueue = []; // Clear queue
    return events;
  }

  /**
   * Generate suggestion based on context
   */
  generateSuggestion(context: {
    errorCount?: number;
    successCount?: number;
    sessionDuration?: number; // in minutes
  }): string | null {
    if (!this.canSuggest()) return null;

    // Long session suggestion
    if (context.sessionDuration && context.sessionDuration > 120) {
      this.recordSuggestion();
      return "You've been working for over 2 hours. Consider taking a short break! 🌿";
    }

    // Multiple errors suggestion
    if (context.errorCount && context.errorCount > 5) {
      this.recordSuggestion();
      return "I notice you're encountering multiple errors. Would you like me to help debug this issue? 🔍";
    }

    // Success celebration
    if (context.successCount && context.successCount > 3) {
      this.recordSuggestion();
      return "Great progress! You're on a roll with these successes! 🎉";
    }

    return null;
  }

  /**
   * Enable or disable proactive behavior
   */
  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    logger.info(`Proactive behavior ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Get proactive behavior status
   */
  isEnabled(): boolean {
    return this.enabled;
  }
}
