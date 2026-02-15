/**
 * Code Reviewer
 * Automated code analysis and suggestions
 */

import { readFileSync } from 'fs';
import logger from '../utils/logger.js';

interface CodeReviewResult {
  filePath: string;
  issues: CodeIssue[];
  suggestions: string[];
  metrics: {
    linesOfCode: number;
    complexity?: number;
  };
}

interface CodeIssue {
  type: 'error' | 'warning' | 'info';
  line?: number;
  description: string;
  suggestion?: string;
}

export class CodeReviewer {
  /**
   * Review a code file
   */
  async reviewFile(filePath: string, focusAreas?: string[]): Promise<CodeReviewResult> {
    try {
      const code = readFileSync(filePath, 'utf-8');
      const lines = code.split('\n');

      const issues: CodeIssue[] = [];
      const suggestions: string[] = [];

      // Basic code analysis
      // 1. Check for long lines
      lines.forEach((line, index) => {
        if (line.length > 120) {
          issues.push({
            type: 'warning',
            line: index + 1,
            description: `Line exceeds 120 characters (${line.length} chars)`,
            suggestion: 'Consider breaking this line into multiple lines',
          });
        }
      });

      // 2. Check for TODO comments
      lines.forEach((line, index) => {
        if (line.includes('TODO') || line.includes('FIXME')) {
          issues.push({
            type: 'info',
            line: index + 1,
            description: 'TODO/FIXME comment found',
            suggestion: 'Consider addressing this comment or creating a task',
          });
        }
      });

      // 3. Check for console.log (in JS/TS files)
      if (filePath.endsWith('.js') || filePath.endsWith('.ts')) {
        lines.forEach((line, index) => {
          if (line.includes('console.log') && !line.trim().startsWith('//')) {
            issues.push({
              type: 'warning',
              line: index + 1,
              description: 'console.log statement found',
              suggestion: 'Consider using a proper logging library',
            });
          }
        });
      }

      // Add general suggestions
      if (lines.length > 500) {
        suggestions.push('File is quite large (>500 lines). Consider splitting into smaller modules.');
      }

      logger.info(`Code review completed for: ${filePath}`);

      return {
        filePath,
        issues,
        suggestions,
        metrics: {
          linesOfCode: lines.length,
        },
      };
    } catch (error: any) {
      logger.error(`Code review failed for ${filePath}:`, error);
      throw error;
    }
  }

  /**
   * Review multiple files
   */
  async reviewMultiple(filePaths: string[]): Promise<CodeReviewResult[]> {
    const results: CodeReviewResult[] = [];

    for (const filePath of filePaths) {
      try {
        const result = await this.reviewFile(filePath);
        results.push(result);
      } catch (error) {
        logger.error(`Failed to review ${filePath}:`, error);
      }
    }

    return results;
  }
}
