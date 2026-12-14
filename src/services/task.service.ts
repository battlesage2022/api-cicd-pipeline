import crypto from 'crypto';
import {
  CreateTaskInput,
  Task,
  TaskFilter,
  TaskPriority,
  TaskStats,
  TaskStatus,
  UpdateTaskInput,
} from '../types/task';

export const VALID_STATUSES: TaskStatus[] = ['todo', 'in-progress', 'done'];
export const VALID_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high'];

export class ValidationError extends Error {
  public readonly statusCode = 400;

  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends Error {
  public readonly statusCode = 404;

  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export class TaskService {
  private tasks: Map<string, Task> = new Map();

  constructor(seedDefaultTasks = true) {
    if (seedDefaultTasks) {
      this.seed();
    }
  }

  private seed(): void {
    const now = new Date().toISOString();
    const initialTasks: Task[] = [
      {
        id: 'task-1',
        title: 'Configure GitHub Actions CI pipeline',
        description: 'Run typecheck, build, and automated tests on every push.',
        status: 'done',
        priority: 'high',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'task-2',
        title: 'Automate production deployment to Vercel',
        description: 'Deploy verified builds from main and verify via /api/health.',
        status: 'in-progress',
        priority: 'high',
        createdAt: now,
        updatedAt: now,
      },
    ];

    for (const task of initialTasks) {
      this.tasks.set(task.id, task);
    }
  }

  public getAll(filter?: TaskFilter): Task[] {
    let result = Array.from(this.tasks.values());

    if (filter?.status) {
      if (!VALID_STATUSES.includes(filter.status)) {
        throw new ValidationError(
          `Invalid status filter. Allowed values: ${VALID_STATUSES.join(', ')}`
        );
      }
      result = result.filter((task) => task.status === filter.status);
    }

    if (filter?.priority) {
      if (!VALID_PRIORITIES.includes(filter.priority)) {
        throw new ValidationError(
          `Invalid priority filter. Allowed values: ${VALID_PRIORITIES.join(', ')}`
        );
      }
      result = result.filter((task) => task.priority === filter.priority);
    }

    return result;
  }

  public getById(id: string): Task {
    const task = this.tasks.get(id);
    if (!task) {
      throw new NotFoundError(`Task with id "${id}" not found`);
    }
    return task;
  }

  public create(input: CreateTaskInput): Task {
    const title = typeof input.title === 'string' ? input.title.trim() : '';
    if (!title) {
      throw new ValidationError('Task title is required and cannot be empty');
    }
    if (title.length > 120) {
      throw new ValidationError('Task title must be 120 characters or fewer');
    }

    const priority: TaskPriority = input.priority ?? 'medium';
    if (!VALID_PRIORITIES.includes(priority)) {
      throw new ValidationError(
        `Invalid priority. Allowed values: ${VALID_PRIORITIES.join(', ')}`
      );
    }

    const description =
      typeof input.description === 'string' ? input.description.trim() : '';

    const now = new Date().toISOString();
    const task: Task = {
      id: `task-${crypto.randomUUID().slice(0, 8)}`,
      title,
      description,
      status: 'todo',
      priority,
      createdAt: now,
      updatedAt: now,
    };

    this.tasks.set(task.id, task);
    return task;
  }

  public update(id: string, input: UpdateTaskInput): Task {
    const existing = this.getById(id);

    let title = existing.title;
    if (input.title !== undefined) {
      const trimmed = typeof input.title === 'string' ? input.title.trim() : '';
      if (!trimmed) {
        throw new ValidationError('Task title cannot be empty');
      }
      if (trimmed.length > 120) {
        throw new ValidationError('Task title must be 120 characters or fewer');
      }
      title = trimmed;
    }

    let status = existing.status;
    if (input.status !== undefined) {
      if (!VALID_STATUSES.includes(input.status)) {
        throw new ValidationError(
          `Invalid status. Allowed values: ${VALID_STATUSES.join(', ')}`
        );
      }
      status = input.status;
    }

    let priority = existing.priority;
    if (input.priority !== undefined) {
      if (!VALID_PRIORITIES.includes(input.priority)) {
        throw new ValidationError(
          `Invalid priority. Allowed values: ${VALID_PRIORITIES.join(', ')}`
        );
      }
      priority = input.priority;
    }

    const description =
      input.description !== undefined
        ? String(input.description).trim()
        : existing.description;

    const updated: Task = {
      ...existing,
      title,
      description,
      status,
      priority,
      updatedAt: new Date().toISOString(),
    };

    this.tasks.set(id, updated);
    return updated;
  }

  public delete(id: string): Task {
    const existing = this.getById(id);
    this.tasks.delete(id);
    return existing;
  }

  public getStats(): TaskStats {
    const all = Array.from(this.tasks.values());
    const byStatus: Record<TaskStatus, number> = {
      todo: 0,
      'in-progress': 0,
      done: 0,
    };
    const byPriority: Record<TaskPriority, number> = {
      low: 0,
      medium: 0,
      high: 0,
    };

    for (const task of all) {
      byStatus[task.status] += 1;
      byPriority[task.priority] += 1;
    }

    const total = all.length;
    const completionRate =
      total === 0 ? 0 : Math.round((byStatus.done / total) * 100);

    return {
      total,
      byStatus,
      byPriority,
      completionRate,
    };
  }

  public clear(): void {
    this.tasks.clear();
  }
}

export const taskService = new TaskService(true);
