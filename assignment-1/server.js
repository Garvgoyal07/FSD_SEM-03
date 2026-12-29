'use strict';

const express = require('express');

const app = express();
app.use(express.json());

const products = [
  { id: 1, name: 'Wireless Mouse', category: 'Electronics', price: 24.99, quantity: 50 },
  { id: 2, name: 'Desk Lamp', category: 'Home', price: 39.99, quantity: 20 },
  { id: 3, name: 'Notebook', category: 'Stationery', price: 4.5, quantity: 100 },
];
let nextProductId = Math.max(...products.map((product) => product.id)) + 1;

function getProductFields(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }

  return {
    name: body.name,
    category: body.category,
    price: body.price,
    quantity: body.quantity,
  };
}

function validateProduct(product) {
  if (typeof product.name !== 'string' || product.name.trim() === '') {
    return 'A non-empty name is required.';
  }
  if (typeof product.category !== 'string' || product.category.trim() === '') {
    return 'A non-empty category is required.';
  }
  if (typeof product.price !== 'number' || !Number.isFinite(product.price) || product.price < 0) {
    return 'Price must be a non-negative number.';
  }
  if (!Number.isInteger(product.quantity) || product.quantity < 0) {
    return 'Quantity must be a non-negative integer.';
  }

  return null;
}

app.get('/', (request, response) => {
  response.json({
    message: 'Welcome to the Product Management API.',
    endpoints: [
      'GET /products',
      'GET /products/category/:category',
      'GET /products/:id',
      'POST /products',
      'PUT /products/:id',
      'DELETE /products/:id',
    ],
  });
});

app.get('/products', (request, response) => {
  response.json(products);
});

app.get('/products/category/:category', (request, response) => {
  const category = request.params.category.toLowerCase();
  const matchingProducts = products.filter(
    (product) => product.category.toLowerCase() === category,
  );

  if (matchingProducts.length === 0) {
    return response.status(404).json({
      error: `No products found in category '${request.params.category}'.`,
    });
  }

  return response.json(matchingProducts);
});

app.get('/products/:id', (request, response) => {
  const product = products.find((item) => item.id === Number(request.params.id));
  if (!product) {
    return response.status(404).json({
      error: `Product with ID '${request.params.id}' not found.`,
    });
  }

  return response.json(product);
});

app.post('/products', (request, response) => {
  const fields = getProductFields(request.body);
  if (!fields) {
    return response.status(400).json({ error: 'A JSON object with product fields is required.' });
  }

  const error = validateProduct(fields);
  if (error) {
    return response.status(400).json({ error });
  }

  const product = {
    id: nextProductId++,
    ...fields,
    name: fields.name.trim(),
    category: fields.category.trim(),
  };
  products.push(product);
  return response.status(201).json(product);
});

app.put('/products/:id', (request, response) => {
  const product = products.find((item) => item.id === Number(request.params.id));
  if (!product) {
    return response.status(404).json({
      error: `Product with ID '${request.params.id}' not found.`,
    });
  }

  const fields = getProductFields(request.body);
  if (!fields) {
    return response.status(400).json({ error: 'A JSON object with product fields is required.' });
  }

  const updates = Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined),
  );
  if (Object.keys(updates).length === 0) {
    return response.status(400).json({ error: 'At least one product field must be provided.' });
  }

  const updatedProduct = { ...product, ...updates, id: product.id };
  const error = validateProduct(updatedProduct);
  if (error) {
    return response.status(400).json({ error });
  }

  updatedProduct.name = updatedProduct.name.trim();
  updatedProduct.category = updatedProduct.category.trim();
  Object.assign(product, updatedProduct);
  return response.json(product);
});

app.delete('/products/:id', (request, response) => {
  const index = products.findIndex((item) => item.id === Number(request.params.id));
  if (index === -1) {
    return response.status(404).json({
      error: `Product with ID '${request.params.id}' not found.`,
    });
  }

  products.splice(index, 1);
  return response.status(204).end();
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 8080;
  app.listen(port, () => {
    console.log(`Product API listening at http://localhost:${port}`);
  });
}

module.exports = app;
