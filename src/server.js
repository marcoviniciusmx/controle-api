import { createServer } from 'node:http';
import app from './app.js';
import { env } from './config/env.js';
import { iniciarWebSocket } from './websocket/server.js';

const server = createServer(app);
iniciarWebSocket(server);

if (process.env.NODE_ENV !== 'test') {
  server.listen(env.port, () => {
    console.log(`Controle API em http://localhost:${env.port}`);
  });
}

export default server;
