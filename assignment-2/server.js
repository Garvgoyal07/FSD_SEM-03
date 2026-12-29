'use strict';

const path = require('node:path');
const express = require('express');

const app = express();
const publicDirectory = path.join(__dirname, 'public');

app.use(express.json());

const books = [
  {
    id: 1,
    title: 'The Left Hand of Darkness',
    author: 'Ursula K. Le Guin',
    category: 'Science Fiction',
    isbn: '9780441478125',
    available: true,
    status: 'Available',
  },
  {
    id: 2,
    title: 'The Hobbit',
    author: 'J.R.R. Tolkien',
    category: 'Fantasy',
    isbn: '9780547928227',
    available: true,
    status: 'Available',
  },
  {
    id: 3,
    title: 'Educated',
    author: 'Tara Westover',
    category: 'Memoir',
    isbn: '9780399590504',
    available: false,
    status: 'Checked out',
  },
  {
    id: 4,
    title: 'The Dispossessed',
    author: 'Ursula K. Le Guin',
    category: 'Science Fiction',
    isbn: '9780061054884',
    available: true,
    status: 'Available',
  },
];
let nextBookId = Math.max(...books.map((book) => book.id)) + 1;

function readBookFields(body, existingBook = null) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'A JSON object with book details is required.' };
  }

  const fields = {};
  for (const field of ['title', 'author', 'category', 'isbn']) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      if (typeof body[field] !== 'string' || body[field].trim() === '') {
        return { error: `${field} must be a non-empty string.` };
      }
      fields[field] = body[field].trim();
    }
  }

  if (!existingBook) {
    const requiredFields = ['title', 'author', 'category', 'isbn'];
    const missingFields = requiredFields.filter((field) => !fields[field]);
    if (missingFields.length > 0) {
      return { error: `Required fields: ${requiredFields.join(', ')}.` };
    }
  } else if (Object.keys(fields).length === 0
      && !Object.prototype.hasOwnProperty.call(body, 'available')
      && !Object.prototype.hasOwnProperty.call(body, 'status')) {
    return { error: 'At least one book field must be provided.' };
  }

  let available = existingBook ? existingBook.available : true;
  if (Object.prototype.hasOwnProperty.call(body, 'available')) {
    if (typeof body.available !== 'boolean') {
      return { error: 'available must be a boolean.' };
    }
    available = body.available;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'status')) {
    if (typeof body.status !== 'string') {
      return { error: 'status must be Available or Checked out.' };
    }

    const normalizedStatus = body.status.trim().toLowerCase();
    if (normalizedStatus !== 'available' && normalizedStatus !== 'checked out') {
      return { error: 'status must be Available or Checked out.' };
    }

    const statusAvailability = normalizedStatus === 'available';
    if (Object.prototype.hasOwnProperty.call(body, 'available')
        && available !== statusAvailability) {
      return { error: 'available and status must describe the same book state.' };
    }
    available = statusAvailability;
  }

  return {
    book: {
      ...(existingBook || {}),
      ...fields,
      available,
      status: available ? 'Available' : 'Checked out',
    },
  };
}

app.get('/api/health', (request, response) => {
  response.json({ status: 'ok' });
});

app.get('/api/books', (request, response) => {
  response.json(books);
});

app.post('/api/books', (request, response) => {
  const result = readBookFields(request.body);
  if (result.error) {
    return response.status(400).json({ error: result.error });
  }

  const book = { id: nextBookId++, ...result.book };
  books.push(book);
  return response.status(201).json(book);
});

app.put('/api/books/:id', (request, response) => {
  const book = books.find((item) => item.id === Number(request.params.id));
  if (!book) {
    return response.status(404).json({ error: `Book with ID '${request.params.id}' not found.` });
  }

  const result = readBookFields(request.body, book);
  if (result.error) {
    return response.status(400).json({ error: result.error });
  }

  Object.assign(book, result.book, { id: book.id });
  return response.json(book);
});

app.delete('/api/books/:id', (request, response) => {
  const index = books.findIndex((item) => item.id === Number(request.params.id));
  if (index === -1) {
    return response.status(404).json({ error: `Book with ID '${request.params.id}' not found.` });
  }

  books.splice(index, 1);
  return response.status(204).end();
});

app.use(express.static(publicDirectory));

if (require.main === module) {
  const port = Number(process.env.PORT) || 8081;
  app.listen(port, () => {
    console.log(`Library Management System listening at http://localhost:${port}`);
  });
}

module.exports = app;
