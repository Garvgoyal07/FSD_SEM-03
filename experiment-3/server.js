'use strict';

const http = require('node:http');

const server = http.createServer((request, response) => {
  response.writeHead(200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'X-Experiment': 'basic-http-server',
  });
  response.end('Hello World');
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  server.listen(port, () => {
    console.log(`HTTP server listening at http://localhost:${port}`);
  });
}

module.exports = server;
