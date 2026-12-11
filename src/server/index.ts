import { serve } from '@hono/node-server';
import { createServer, getServerPort } from '@devvit/web/server';
import { Hono } from 'hono';

const app = new Hono();

app.get('/api/health', (context) => context.json({ ok: true }));

serve({
  fetch: app.fetch,
  createServer,
  port: getServerPort(),
});
