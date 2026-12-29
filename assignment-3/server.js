'use strict';

const http = require('node:http');

const port = Number(process.env.PORT) || 8082;

function sendResponse(response, statusCode, contentType, body) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Powered-By-Assignment', 'Assignment-3');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.writeHead(statusCode, {
    'Content-Type': contentType,
  });
  response.end(body);
}

const server = http.createServer((request, response) => {
  const pathname = request.url.split('?')[0];

  if (request.method === 'GET' && pathname === '/') {
    return sendResponse(
      response,
      200,
      'text/plain; charset=utf-8',
      'Hello from Assignment 3!',
    );
  }

  if (request.method === 'GET' && pathname === '/about') {
    const page = [
      '<!doctype html>',
      '<html lang="en">',
      '<head><meta charset="utf-8"><title>About Assignment 3</title></head>',
      '<body><h1>About Assignment 3</h1><p>A Node.js HTTP server with custom response headers.</p></body>',
      '</html>',
    ].join('');

    return sendResponse(response, 200, 'text/html; charset=utf-8', page);
  }

  if (request.method === 'GET' && pathname === '/info') {
    const information = {
      server: {
        name: 'Assignment-3 Node.js HTTP Server',
        port,
      },
      request: {
        method: request.method,
        url: request.url,
        httpVersion: request.httpVersion,
        host: request.headers.host || '',
      },
    };

    return sendResponse(
      response,
      200,
      'application/json; charset=utf-8',
      JSON.stringify(information),
    );
  }

  return sendResponse(
    response,
    404,
    'application/json; charset=utf-8',
    JSON.stringify({ error: 'Not Found', path: request.url }),
  );
});

if (require.main === module) {
  server.listen(port, () => {
    console.log(`Assignment 3 server listening at http://localhost:${port}/ (port ${port})`);
  });
}

module.exports = server;
