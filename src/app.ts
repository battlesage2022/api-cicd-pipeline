import cors from 'cors';
import express, { Express, Request, Response } from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';
import healthRoutes from './routes/health.routes';
import taskRoutes from './routes/task.routes';

export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get('/', (_req: Request, res: Response) => {
    res.status(200).json({
      service: env.API_NAME,
      version: env.APP_VERSION,
      status: 'running',
      endpoints: {
        health: '/api/health',
        tasks: '/api/tasks',
        taskStats: '/api/tasks/stats',
      },
    });
  });

  app.use('/api/health', healthRoutes);
  app.use('/api/tasks', taskRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
