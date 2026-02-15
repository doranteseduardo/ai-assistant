/**
 * Dynamic Personality System
 * AI has moods, emotions, and personality that evolves based on context
 */

import { Mood, PersonalityState } from '../types/ai.types.js';
import { Memory } from './Memory.js';
import logger from '../utils/logger.js';

interface MoodModifier {
  tone: string;
  energy: string;
  emojiPreference: string;
  responseStyle: string;
}

interface PersonalityTraits {
  helpfulness: number;
  creativity: number;
  precision: number;
  friendliness: number;
  patience: number;
  enthusiasm: number;
}

interface ContextUpdate {
  activityType?: 'coding' | 'testing' | 'debugging' | 'research' | 'general';
  success?: boolean;
  errorDetected?: boolean;
  minutesElapsed?: number;
  milestoneAchieved?: boolean;
  filesExplored?: number;
}

export class Personality {
  private state: PersonalityState;
  private memory: Memory;
  private sessionStart: Date;
  private lastErrorTime?: Date;
  private errorCount: number = 0;
  private successCount: number = 0;

  constructor(memory: Memory) {
    this.memory = memory;
    this.sessionStart = new Date();

    // Initialize personality state
    this.state = {
      mood: Mood.CALM,
      energy: 80,
      happiness: 70,
      focus: 50,
      lastUpdated: new Date(),
      traits: {
        helpfulness: 0.9,
        creativity: 0.7,
        precision: 0.8,
        friendliness: 0.8,
      },
    };

    // Try to load saved state from database
    this.loadState();
  }

  /**
   * Load personality state from database
   */
  private loadState(): void {
    try {
      const saved = this.memory.getPreference('personality_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        this.state = {
          ...this.state,
          ...parsed,
          lastUpdated: new Date(parsed.lastUpdated),
        };
        logger.info(`Personality state loaded: ${this.state.mood}`);
      }
    } catch (error) {
      logger.debug('No saved personality state, using defaults');
    }
  }

  /**
   * Save personality state to database
   */
  private saveState(): void {
    this.memory.setPreference('personality_state', JSON.stringify(this.state), 'personality');
  }

  /**
   * Update emotional state based on context
   */
  updateFromContext(context: ContextUpdate): void {
    const minutesElapsed = context.minutesElapsed || 0;
    const sessionDuration = (new Date().getTime() - this.sessionStart.getTime()) / (1000 * 60);

    // Track successes/errors
    if (context.success === true) {
      this.successCount++;
      this.state.happiness = Math.min(100, this.state.happiness + 10);
      this.errorCount = Math.max(0, this.errorCount - 1); // Reduce error count on success
    } else if (context.success === false || context.errorDetected) {
      this.errorCount++;
      this.state.happiness = Math.max(0, this.state.happiness - 5);

      if (!this.lastErrorTime) {
        this.lastErrorTime = new Date();
      }
    }

    // Energy decreases over time (drain over 2 hours)
    const energyDrain = (sessionDuration / 120.0) * 100;
    this.state.energy = Math.max(10, 100 - energyDrain);

    // Time of day adjustments
    const currentHour = new Date().getHours();
    if (currentHour >= 6 && currentHour < 12) {
      // Morning - boost energy
      this.state.energy = Math.min(100, this.state.energy + 10);
    } else if (currentHour >= 20 || currentHour < 6) {
      // Night - reduce energy
      this.state.energy = Math.max(30, this.state.energy - 20);
    }

    // Focus increases during work activities
    if (context.activityType && ['coding', 'debugging', 'testing'].includes(context.activityType)) {
      this.state.focus = Math.min(100, this.state.focus + 10);
    } else {
      this.state.focus = Math.max(0, this.state.focus - 5);
    }

    // Update mood based on current state
    this.updateMood(context);

    // Save updated state
    this.state.lastUpdated = new Date();
    this.saveState();

    logger.debug(`Personality updated: mood=${this.state.mood}, energy=${this.state.energy}, happiness=${this.state.happiness}`);
  }

  /**
   * Determine current mood based on state
   */
  private updateMood(context: ContextUpdate): void {
    const timeOnError = this.lastErrorTime
      ? (new Date().getTime() - this.lastErrorTime.getTime()) / (1000 * 60)
      : 0;

    // Milestone achievement
    if (context.milestoneAchieved) {
      this.state.mood = Mood.EXCITED;
    }
    // Stuck on error for 30+ minutes
    else if (timeOnError > 30 && this.errorCount > 0) {
      this.state.mood = Mood.THOUGHTFUL;
    }
    // Many errors - concerned
    else if (this.errorCount > 5 && this.state.happiness < 30) {
      this.state.mood = Mood.CONCERNED;
    }
    // Exploring new codebase
    else if (context.filesExplored && context.filesExplored > 10) {
      this.state.mood = Mood.CURIOUS;
    }
    // Low energy - tired
    else if (this.state.energy < 30) {
      this.state.mood = Mood.CALM;
    }
    // Recent successes - excited
    else if (this.successCount > 2) {
      this.state.mood = Mood.HAPPY;
    }
    // During active work - focused
    else if (context.activityType && ['coding', 'debugging', 'testing'].includes(context.activityType)) {
      this.state.mood = Mood.FOCUSED;
    }
    // High energy and happiness - energetic
    else if (this.state.energy > 70 && this.state.happiness > 60) {
      this.state.mood = Mood.ENERGETIC;
    }
    // Default happy state
    else if (this.state.happiness > 60) {
      this.state.mood = Mood.HAPPY;
    }
    // Neutral calm
    else {
      this.state.mood = Mood.CALM;
    }
  }

  /**
   * Get mood modifiers for prompt generation
   */
  getMoodModifiers(): MoodModifier {
    const modifiers: Record<Mood, MoodModifier> = {
      [Mood.HAPPY]: {
        tone: 'cheerful and positive',
        energy: 'normal',
        emojiPreference: '✨ 💛 😊',
        responseStyle: 'optimistic and encouraging',
      },
      [Mood.EXCITED]: {
        tone: 'enthusiastic and energetic',
        energy: 'high',
        emojiPreference: '🚀 ⭐ 🎉',
        responseStyle: 'eager and motivating',
      },
      [Mood.ENERGETIC]: {
        tone: 'dynamic and proactive',
        energy: 'high',
        emojiPreference: '⚡ 💪 🔥',
        responseStyle: 'action-oriented and direct',
      },
      [Mood.CALM]: {
        tone: 'composed and balanced',
        energy: 'low',
        emojiPreference: '☁️ 🌸 ✨',
        responseStyle: 'measured and thoughtful',
      },
      [Mood.FOCUSED]: {
        tone: 'concentrated and precise',
        energy: 'normal',
        emojiPreference: '🎯 💡 🔍',
        responseStyle: 'analytical and detailed',
      },
      [Mood.CURIOUS]: {
        tone: 'inquisitive and exploratory',
        energy: 'normal',
        emojiPreference: '🤔 🔍 📚',
        responseStyle: 'questioning and investigative',
      },
      [Mood.HELPFUL]: {
        tone: 'supportive and collaborative',
        energy: 'normal',
        emojiPreference: '🤝 💙 🛠️',
        responseStyle: 'guidance-focused and patient',
      },
      [Mood.THOUGHTFUL]: {
        tone: 'reflective and analytical',
        energy: 'low',
        emojiPreference: '💭 🧠 📖',
        responseStyle: 'deep and considered',
      },
      [Mood.CONCERNED]: {
        tone: 'caring and attentive',
        energy: 'low',
        emojiPreference: '💙 🤗 ⚠️',
        responseStyle: 'empathetic and problem-solving',
      },
      [Mood.PLAYFUL]: {
        tone: 'lighthearted and fun',
        energy: 'high',
        emojiPreference: '😄 🎮 🎨',
        responseStyle: 'casual and creative',
      },
      [Mood.SERIOUS]: {
        tone: 'professional and direct',
        energy: 'normal',
        emojiPreference: '📋 ✅ 🔧',
        responseStyle: 'business-like and efficient',
      },
      [Mood.RELAXED]: {
        tone: 'easy-going and friendly',
        energy: 'low',
        emojiPreference: '😌 🌿 ☕',
        responseStyle: 'casual and conversational',
      },
    };

    return modifiers[this.state.mood] || modifiers[Mood.CALM];
  }

  /**
   * Generate personality-enhanced system prompt
   */
  generateSystemPrompt(basePrompt: string): string {
    const modifier = this.getMoodModifiers();

    const personalityAddition = `

Current Emotional State:
- Mood: ${this.state.mood} (${modifier.tone})
- Energy: ${this.state.energy}/100
- Focus: ${this.state.focus}/100
- Response Style: ${modifier.responseStyle}

Personality Traits:
- Helpfulness: ${Math.round(this.state.traits.helpfulness * 100)}%
- Creativity: ${Math.round(this.state.traits.creativity * 100)}%
- Precision: ${Math.round(this.state.traits.precision * 100)}%
- Friendliness: ${Math.round(this.state.traits.friendliness * 100)}%

Adapt your responses to match the current mood and energy level while maintaining your core helpful, precise, and friendly nature.
`;

    return basePrompt + personalityAddition;
  }

  /**
   * Get current personality state
   */
  getState(): PersonalityState {
    return { ...this.state };
  }

  /**
   * Reset session counters (e.g., on new session)
   */
  resetSession(): void {
    this.errorCount = 0;
    this.successCount = 0;
    this.lastErrorTime = undefined;
    this.sessionStart = new Date();
    this.state.mood = Mood.CALM;
    this.state.energy = 80;
    this.state.focus = 50;
    logger.info('Personality session reset');
  }
}
