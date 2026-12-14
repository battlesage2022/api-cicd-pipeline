import { NextFunction, Request, Response } from 'express';
import { taskService } from '../services/task.service';
import { TaskPriority, TaskStatus } from '../types/task';

export function listTasks(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const status = req.query.status as TaskStatus | undefined;
    const priority = req.query.priority as TaskPriority | undefined;
    const tasks = taskService.getAll({ status, priority });
    res.status(200).json({ data: tasks, count: tasks.length });
  } catch (error) {
    next(error);
  }
}

export function getTaskStats(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const stats = taskService.getStats();
    res.status(200).json({ data: stats });
  } catch (error) {
    next(error);
  }
}

export function getTaskById(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const id = String(req.params.id);
    const task = taskService.getById(id);
    res.status(200).json({ data: task });
  } catch (error) {
    next(error);
  }
}

export function createTask(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const task = taskService.create(req.body ?? {});
    res.status(201).json({ data: task });
  } catch (error) {
    next(error);
  }
}

export function updateTask(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const id = String(req.params.id);
    const task = taskService.update(id, req.body ?? {});
    res.status(200).json({ data: task });
  } catch (error) {
    next(error);
  }
}

export function deleteTask(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const id = String(req.params.id);
    const deleted = taskService.delete(id);
    res.status(200).json({ data: deleted, message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
}
