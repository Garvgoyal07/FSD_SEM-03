'use strict';

const express = require('express');

const app = express();

app.use((request, response, next) => {
  request.requestTime = new Date().toISOString();
  response.set('X-Experiment', 'express-middleware');
  next();
});

app.use(express.json());

app.get('/', (request, response) => {
  response.type('html').send([
    '<!doctype html>',
    '<html lang="en">',
    '<head><meta charset="utf-8"><title>Experiment 6: Express Middleware</title></head>',
    '<body>',
    '<h1>Experiment 6: Express Middleware</h1>',
    '<p>This server adds request metadata and parses JSON with Express middleware.</p>',
    '<ul>',
    '<li><a href="/api/status">GET /api/status</a> - show request metadata</li>',
    '<li>POST /api/echo - return a JSON request body</li>',
    '</ul>',
    '</body>',
    '</html>',
  ].join(''));
});

app.get('/api/status', (request, response) => {
  response.json({
    message: 'Middleware is active.',
    method: request.method,
    requestTime: request.requestTime,
  });
});

app.post('/api/echo', (request, response) => {
  response.json({ received: request.body });
});

app.use((request, response) => {
  response.status(404).json({ error: 'Route not found.' });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 8085;
  app.listen(port, () => {
    console.log(`Experiment 6 server listening at http://localhost:${port}`);
  });
}

module.exports = app;
