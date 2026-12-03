import { Hono } from 'hono';
import type { TaskRequest, TaskResponse } from '@devvit/web/server';
import { createDailyPostIfMissing } from '../core/post';

export const scheduler = new Hono();

scheduler.post('/daily-post', async (c) => {
  try {
    await c.req.json<TaskRequest>();
    await createDailyPostIfMissing();
    return c.json<TaskResponse>({}, 200);
  } catch (error) {
    console.error('Failed to create scheduled daily post:', error);
    return c.json<TaskResponse>({}, 500);
  }
});
