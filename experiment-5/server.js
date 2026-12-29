'use strict';

const express = require('express');

const app = express();
app.use(express.json());

const items = new Map();
let nextId = 1;

function getItemName(body) {
  if (!body || typeof body.name !== 'string' || body.name.trim() === '') {
    return null;
  }

  return body.name.trim();
}

app.get('/api/items', (request, response) => {
  response.json(Array.from(items.values()));
});

app.get('/api/items/:id', (request, response) => {
  const item = items.get(Number(request.params.id));
  if (!item) {
    return response.status(404).json({ error: 'Item not found.' });
  }

  return response.json(item);
});

app.post('/api/items', (request, response) => {
  const name = getItemName(request.body);
  if (!name) {
    return response.status(400).json({ error: 'A non-empty name is required.' });
  }

  const item = { id: nextId++, name };
  items.set(item.id, item);
  return response.status(201).json(item);
});

app.put('/api/items/:id', (request, response) => {
  const id = Number(request.params.id);
  const existingItem = items.get(id);
  if (!existingItem) {
    return response.status(404).json({ error: 'Item not found.' });
  }

  const name = getItemName(request.body);
  if (!name) {
    return response.status(400).json({ error: 'A non-empty name is required.' });
  }

  const updatedItem = { ...existingItem, name };
  items.set(id, updatedItem);
  return response.json(updatedItem);
});

app.delete('/api/items/:id', (request, response) => {
  const id = Number(request.params.id);
  if (!items.has(id)) {
    return response.status(404).json({ error: 'Item not found.' });
  }

  items.delete(id);
  return response.status(204).end();
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => {
    console.log(`REST API listening at http://localhost:${port}`);
  });
}

module.exports = app;
