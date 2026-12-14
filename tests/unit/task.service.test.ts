import { beforeEach, describe, expect, it } from 'vitest';
import {
  NotFoundError,
  TaskService,
  ValidationError,
} from '../../src/services/task.service';

describe('TaskService (Unit Tests)', () => {
  let service: TaskService;

  beforeEach(() => {
    service = new TaskService(false);
  });

  describe('create()', () => {
    it('creates a task with default status and priority', () => {
      const task = service.create({
        title: 'Write unit tests',
        description: 'Cover core business logic',
      });

      expect(task.id).toMatch(/^task-/);
      expect(task.title).toBe('Write unit tests');
      expect(task.description).toBe('Cover core business logic');
      expect(task.status).toBe('todo');
      expect(task.priority).toBe('medium');
      expect(task.createdAt).toBeTruthy();
      expect(task.updatedAt).toBeTruthy();
    });

    it('trims whitespace from title and description', () => {
      const task = service.create({
        title: '   Trimmed Title   ',
        description: '  Clean description  ',
        priority: 'high',
      });

      expect(task.title).toBe('Trimmed Title');
      expect(task.description).toBe('Clean description');
      expect(task.priority).toBe('high');
    });

    it('throws ValidationError when title is empty or whitespace', () => {
      expect(() => service.create({ title: '' })).toThrow(ValidationError);
      expect(() => service.create({ title: '    ' })).toThrow(ValidationError);
    });

    it('throws ValidationError when title exceeds 120 characters', () => {
      const longTitle = 'a'.repeat(121);
      expect(() => service.create({ title: longTitle })).toThrow(
        ValidationError
      );
    });

    it('throws ValidationError for invalid priority', () => {
      expect(() =>
        service.create({
          title: 'Invalid priority task',
          priority: 'urgent' as never,
        })
      ).toThrow(ValidationError);
    });
  });

  describe('getAll() & filtering', () => {
    beforeEach(() => {
      const t1 = service.create({ title: 'Low task', priority: 'low' });
      const t2 = service.create({ title: 'High task', priority: 'high' });
      service.update(t1.id, { status: 'done' });
      service.update(t2.id, { status: 'in-progress' });
      service.create({ title: 'Medium task', priority: 'medium' });
    });

    it('returns all tasks when no filter is provided', () => {
      expect(service.getAll()).toHaveLength(3);
    });

    it('filters tasks by status', () => {
      const doneTasks = service.getAll({ status: 'done' });
      expect(doneTasks).toHaveLength(1);
      expect(doneTasks[0].title).toBe('Low task');
    });

    it('filters tasks by priority', () => {
      const highTasks = service.getAll({ priority: 'high' });
      expect(highTasks).toHaveLength(1);
      expect(highTasks[0].title).toBe('High task');
    });

    it('throws ValidationError for invalid status filter', () => {
      expect(() => service.getAll({ status: 'archived' as never })).toThrow(
        ValidationError
      );
    });
  });

  describe('getById(), update(), delete()', () => {
    it('retrieves an existing task by id', () => {
      const created = service.create({ title: 'Find me' });
      expect(service.getById(created.id)).toEqual(created);
    });

    it('throws NotFoundError when task does not exist', () => {
      expect(() => service.getById('task-missing')).toThrow(NotFoundError);
    });

    it('updates task fields and preserves unmodified fields', () => {
      const created = service.create({
        title: 'Initial title',
        description: 'Initial desc',
        priority: 'low',
      });

      const updated = service.update(created.id, {
        status: 'done',
        priority: 'high',
      });

      expect(updated.title).toBe('Initial title');
      expect(updated.description).toBe('Initial desc');
      expect(updated.status).toBe('done');
      expect(updated.priority).toBe('high');
    });

    it('throws ValidationError when updating with empty title or invalid status', () => {
      const created = service.create({ title: 'Valid task' });

      expect(() => service.update(created.id, { title: '   ' })).toThrow(
        ValidationError
      );
      expect(() =>
        service.update(created.id, { status: 'cancelled' as never })
      ).toThrow(ValidationError);
    });

    it('deletes a task and removes it from storage', () => {
      const created = service.create({ title: 'Delete me' });
      const deleted = service.delete(created.id);

      expect(deleted.id).toBe(created.id);
      expect(() => service.getById(created.id)).toThrow(NotFoundError);
    });
  });

  describe('getStats()', () => {
    it('returns zeroed stats when there are no tasks', () => {
      const stats = service.getStats();
      expect(stats.total).toBe(0);
      expect(stats.completionRate).toBe(0);
    });

    it('calculates totals, breakdowns, and completion rate accurately', () => {
      const t1 = service.create({ title: 'Task 1', priority: 'high' });
      const t2 = service.create({ title: 'Task 2', priority: 'medium' });
      service.create({ title: 'Task 3', priority: 'low' });
      service.create({ title: 'Task 4', priority: 'high' });

      service.update(t1.id, { status: 'done' });
      service.update(t2.id, { status: 'done' });

      const stats = service.getStats();
      expect(stats.total).toBe(4);
      expect(stats.byStatus).toEqual({ todo: 2, 'in-progress': 0, done: 2 });
      expect(stats.byPriority).toEqual({ low: 1, medium: 1, high: 2 });
      expect(stats.completionRate).toBe(50);
    });
  });
});
