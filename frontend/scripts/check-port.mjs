import net from 'node:net';

const port = Number(process.argv[2]);
if (!Number.isInteger(port) || port <= 0) {
  console.error('Usage: node scripts/check-port.mjs <port>');
  process.exit(2);
}

const server = net.createServer();
server.once('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Stop the existing process and retry.`);
  } else {
    console.error(`Could not check port ${port}: ${error.message}`);
  }
  process.exit(1);
});
server.listen(port, '127.0.0.1', () => {
  server.close(() => process.exit(0));
});
