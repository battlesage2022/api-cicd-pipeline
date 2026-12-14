import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import app from '../../src/app';
import { taskService } from '../../src/services/task.service';

describe('API Endpoints (Integration Tests)', () => {
  beforeEach(() => {
    taskService.clear();
  });

  describe('GET / and GET /api/health', () => {
    it('GET / returns API overview metadata', async () => {
      const res = await request(app).get('/');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('running');
      expect(res.body.endpoints).toMatchObject({
        health: '/api/health',
        tasks: '/api/tasks',
      });
    });

    it('GET /api/health returns 200 OK with service status', async () => {
      const res = await request(app).get('/api/health');

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        status: 'ok',
      });
      expect(typeof res.body.uptimeSeconds).toBe('number');
      expect(res.body.timestamp).toBeTruthy();
    });
  });

  describe('Task CRUD Lifecycle (/api/tasks)', () => {
    it('supports full create -> read -> update -> stats -> delete flow', async () => {
      // 1. Create task
      const createRes = await request(app).post('/api/tasks').send({
        title: 'Verify CI/CD integration',
        description: 'Ensure end-to-end API requests pass',
        priority: 'high',
      });

      expect(createRes.status).toBe(201);
      expect(createRes.body.data.title).toBe('Verify CI/CD integration');
      expect(createRes.body.data.status).toBe('todo');
      const taskId = createRes.body.data.id;

      // 2. List tasks
      const listRes = await request(app).get('/api/tasks');
      expect(listRes.status).toBe(200);
      expect(listRes.body.count).toBe(1);

      // 3. Get by ID
      const getRes = await request(app).get(`/api/tasks/${taskId}`);
      expect(getRes.status).toBe(200);
      expect(getRes.body.data.id).toBe(taskId);

      // 4. Update task
      const updateRes = await request(app)
        .patch(`/api/tasks/${taskId}`)
        .send({ status: 'done' });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.data.status).toBe('done');

      // 5. Check stats
      const statsRes = await request(app).get('/api/tasks/stats');
      expect(statsRes.status).toBe(200);
      expect(statsRes.body.data.completionRate).toBe(100);

      // 6. Delete task
      const deleteRes = await request(app).delete(`/api/tasks/${taskId}`);
      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body.message).toBe('Task deleted successfully');

      // 7. Confirm 404 after deletion
      const missingRes = await request(app).get(`/api/tasks/${taskId}`);
      expect(missingRes.status).toBe(404);
    });

    it('returns 400 ValidationError for invalid task creation payload', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .send({ title: '   ', priority: 'invalid' });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('ValidationError');
    });

    it('returns 404 for unknown routes', async () => {
      const res = await request(app).get('/api/does-not-exist');

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Not Found');
    });
  });
});
