/**
 * Learning System
 * Learns user patterns, project context, and error patterns over time
 */

import { LearningPattern } from '../types/ai.types.js';
import { Memory } from './Memory.js';
import logger from '../utils/logger.js';

interface UserPatterns {
  codingStyle: {
    indentation?: 'tabs' | 'spaces';
    quoteStyle?: 'single' | 'double';
    namingConvention?: 'snake_case' | 'camelCase' | 'PascalCase';
  };
  workflowPreferences: {
    testFirst?: boolean; // TDD or test-after
    commitFrequency?: 'low' | 'medium' | 'high';
  };
}

interface ProjectContext {
  techStack: string[];
  architecturePattern?: string;
  dependencies: string[];
}

interface ErrorPattern {
  errorType: string;
  frequency: number;
  commonFixes: string[];
  avgTimeToFix?: number; // in minutes
}

export class LearningSystem {
  private memory: Memory;
  private userPatterns: UserPatterns;
  private projectContext: ProjectContext;
  private errorPatterns: Map<string, ErrorPattern>;
  private feedbackLog: Array<{ suggestion: string; accepted: boolean; timestamp: Date }>;

  private metrics = {
    totalInteractions: 0,
    suggestionsMade: 0,
    suggestionsAccepted: 0,
    patternsLearned: 0,
    errorsAnalyzed: 0,
  };

  constructor(memory: Memory) {
    this.memory = memory;
    this.userPatterns = {
      codingStyle: {},
      workflowPreferences: {},
    };
    this.projectContext = {
      techStack: [],
      dependencies: [],
    };
    this.errorPatterns = new Map();
    this.feedbackLog = [];

    // Load saved data from memory
    this.loadData();
  }

  /**
   * Load learning data from database
   */
  private loadData(): void {
    try {
      const saved = this.memory.getPreference('learning_data');
      if (saved) {
        const data = JSON.parse(saved);
        this.userPatterns = data.userPatterns || this.userPatterns;
        this.projectContext = data.projectContext || this.projectContext;
        this.metrics = data.metrics || this.metrics;
        logger.info('Learning data loaded from memory');
      }
    } catch (error) {
      logger.debug('No saved learning data, starting fresh');
    }
  }

  /**
   * Save learning data to database
   */
  private saveData(): void {
    const data = {
      userPatterns: this.userPatterns,
      projectContext: this.projectContext,
      metrics: this.metrics,
      lastUpdated: new Date().toISOString(),
    };
    this.memory.setPreference('learning_data', JSON.stringify(data), 'learning');
  }

  /**
   * Observe code edit to learn coding style
   */
  observeCodeEdit(filePath: string, changes: string): void {
    // Detect indentation
    if (changes.includes('\t')) {
      this.userPatterns.codingStyle.indentation = 'tabs';
    } else if (changes.includes('    ')) {
      this.userPatterns.codingStyle.indentation = 'spaces';
    }

    // Detect quote style
    const singleQuotes = (changes.match(/'/g) || []).length;
    const doubleQuotes = (changes.match(/"/g) || []).length;
    if (singleQuotes > doubleQuotes * 2) {
      this.userPatterns.codingStyle.quoteStyle = 'single';
    } else if (doubleQuotes > singleQuotes * 2) {
      this.userPatterns.codingStyle.quoteStyle = 'double';
    }

    // Detect naming convention
    if (/[a-z]+_[a-z]+/.test(changes)) {
      this.userPatterns.codingStyle.namingConvention = 'snake_case';
    } else if (/[a-z]+[A-Z][a-z]+/.test(changes)) {
      this.userPatterns.codingStyle.namingConvention = 'camelCase';
    } else if (/[A-Z][a-z]+[A-Z][a-z]+/.test(changes)) {
      this.userPatterns.codingStyle.namingConvention = 'PascalCase';
    }

    this.saveData();
  }

  /**
   * Record an error pattern
   */
  recordError(errorType: string, errorMessage: string, fix?: string): void {
    const existing = this.errorPatterns.get(errorType);

    if (existing) {
      existing.frequency++;
      if (fix && !existing.commonFixes.includes(fix)) {
        existing.commonFixes.push(fix);
      }
    } else {
      this.errorPatterns.set(errorType, {
        errorType,
        frequency: 1,
        commonFixes: fix ? [fix] : [],
      });
    }

    this.metrics.errorsAnalyzed++;
    this.saveData();
  }

  /**
   * Record feedback on a suggestion
   */
  recordFeedback(suggestion: string, accepted: boolean): void {
    this.feedbackLog.push({
      suggestion,
      accepted,
      timestamp: new Date(),
    });

    this.metrics.suggestionsMade++;
    if (accepted) {
      this.metrics.suggestionsAccepted++;
    }

    // Keep feedback log limited
    if (this.feedbackLog.length > 100) {
      this.feedbackLog.shift();
    }

    this.saveData();
  }

  /**
   * Learn from project structure
   */
  learnProjectStructure(files: string[]): void {
    // Detect tech stack from file extensions and names
    const techStack = new Set<string>();

    for (const file of files) {
      if (file.endsWith('.ts') || file.endsWith('.tsx')) {
        techStack.add('TypeScript');
      } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
        techStack.add('JavaScript');
      } else if (file.endsWith('.py')) {
        techStack.add('Python');
      } else if (file.endsWith('.java')) {
        techStack.add('Java');
      } else if (file.endsWith('.go')) {
        techStack.add('Go');
      }

      // Detect frameworks
      if (file.includes('package.json') || file.includes('node_modules')) {
        techStack.add('Node.js');
      }
      if (file.includes('requirements.txt') || file.includes('__pycache__')) {
        techStack.add('Python');
      }
    }

    this.projectContext.techStack = Array.from(techStack);
    this.saveData();
  }

  /**
   * Get learned patterns as context for AI
   */
  getLearnedContext(): string {
    const context: string[] = [];

    if (this.userPatterns.codingStyle.indentation) {
      context.push(`User prefers ${this.userPatterns.codingStyle.indentation} for indentation`);
    }
    if (this.userPatterns.codingStyle.quoteStyle) {
      context.push(`User prefers ${this.userPatterns.codingStyle.quoteStyle} quotes`);
    }
    if (this.userPatterns.codingStyle.namingConvention) {
      context.push(`User uses ${this.userPatterns.codingStyle.namingConvention} naming convention`);
    }

    if (this.projectContext.techStack.length > 0) {
      context.push(`Tech stack: ${this.projectContext.techStack.join(', ')}`);
    }

    // Add common error patterns
    const topErrors = Array.from(this.errorPatterns.values())
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 3);

    if (topErrors.length > 0) {
      context.push(`Common errors: ${topErrors.map(e => e.errorType).join(', ')}`);
    }

    return context.join('\n');
  }

  /**
   * Get learning metrics
   */
  getMetrics() {
    return { ...this.metrics };
  }

  /**
   * Get suggestion acceptance rate
   */
  getAcceptanceRate(): number {
    if (this.metrics.suggestionsMade === 0) return 0;
    return this.metrics.suggestionsAccepted / this.metrics.suggestionsMade;
  }

  /**
   * Increment interaction counter
   */
  recordInteraction(): void {
    this.metrics.totalInteractions++;
    this.saveData();
  }
}
