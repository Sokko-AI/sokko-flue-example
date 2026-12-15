import { setSokkoProvider, mountSokkoChannels } from '@sokko/flue';
import { createAgentRouter } from '@flue/runtime/routing';
import { Hono } from 'hono';
import { Hello } from './agents/hello.ts';

setSokkoProvider();

const app = new Hono();

mountSokkoChannels(app, { agent: Hello });

app.get('/health', (c) => c.json({ status: 'ok' }));
app.route('/agents/hello', createAgentRouter(Hello));

export default app;
