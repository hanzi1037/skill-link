import http from 'http';
import { Server as IOServer } from 'socket.io';
import buildApp from './app.js';
import env from './config/env.js';
import { connectDB } from './config/db.js';
import registerChatSocket from './sockets/chat.socket.js';

async function main() {
  await connectDB();
  const app = buildApp();
  const server = http.createServer(app);

  const io = new IOServer(server, {
    cors: { origin: env.clientUrl, credentials: true },
  });
  registerChatSocket(io);
  app.set('io', io);

  server.listen(env.port, () => {
    console.log(`[skill-link] api listening on :${env.port}`);
  });
}

main().catch((err) => {
  console.error('[skill-link] fatal startup error', err);
  process.exit(1);
});
