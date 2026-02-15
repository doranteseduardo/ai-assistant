/**
 * Task Planner
 * Multi-step task planning and execution
 */

import { v4 as uuidv4 } from 'uuid';
import logger from '../utils/logger.js';

interface TaskStep {
  id: string;
  description: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  result?: any;
}

interface TaskPlan {
  id: string;
  title: string;
  description: string;
  steps: TaskStep[];
  status: 'planning' | 'executing' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
}

export class TaskPlanner {
  private plans: Map<string, TaskPlan> = new Map();

  /**
   * Create a new task plan
   */
  createPlan(title: string, description: string, steps: string[]): TaskPlan {
    const planId = `plan_${uuidv4().substring(0, 8)}`;

    const plan: TaskPlan = {
      id: planId,
      title,
      description,
      steps: steps.map(desc => ({
        id: `step_${uuidv4().substring(0, 8)}`,
        description: desc,
        status: 'pending',
      })),
      status: 'planning',
      createdAt: new Date(),
    };

    this.plans.set(planId, plan);
    logger.info(`Task plan created: ${title} (${steps.length} steps)`);

    return plan;
  }

  /**
   * Get a task plan
   */
  getPlan(planId: string): TaskPlan | undefined {
    return this.plans.get(planId);
  }

  /**
   * Mark a step as completed
   */
  completeStep(planId: string, stepId: string, result?: any): boolean {
    const plan = this.plans.get(planId);
    if (!plan) return false;

    const step = plan.steps.find(s => s.id === stepId);
    if (!step) return false;

    step.status = 'completed';
    step.result = result;

    // Check if all steps are completed
    const allCompleted = plan.steps.every(s => s.status === 'completed');
    if (allCompleted) {
      plan.status = 'completed';
      plan.completedAt = new Date();
      logger.info(`Task plan completed: ${plan.title}`);
    }

    return true;
  }

  /**
   * Get next pending step
   */
  getNextStep(planId: string): TaskStep | undefined {
    const plan = this.plans.get(planId);
    if (!plan) return undefined;

    return plan.steps.find(s => s.status === 'pending');
  }

  /**
   * List all plans
   */
  listPlans(): TaskPlan[] {
    return Array.from(this.plans.values());
  }
}
