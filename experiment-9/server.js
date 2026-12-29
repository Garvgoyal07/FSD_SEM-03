'use strict';

const express = require('express');
const mongoose = require('mongoose');
const Student = require('./models/Student');

const MONGODB_URI = 'mongodb://127.0.0.1:27017/studentDB';
const PORT = 3000;
const app = express();

app.use(express.json());

function asyncHandler(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

function studentFields(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }

  const fields = {};
  if (Object.prototype.hasOwnProperty.call(body, 'name')) {
    fields.name = body.name;
  }
  if (Object.prototype.hasOwnProperty.call(body, 'age')) {
    fields.age = body.age;
  }

  return fields;
}

app.post('/students', asyncHandler(async (request, response) => {
  const fields = studentFields(request.body);
  if (!fields) {
    return response.status(400).json({ error: 'A JSON object with name and age is required.' });
  }

  const student = await Student.create(fields);
  return response.status(201).json(student);
}));

app.get('/students', asyncHandler(async (request, response) => {
  const students = await Student.find();
  return response.json(students);
}));

app.get('/students/:id', asyncHandler(async (request, response) => {
  const student = await Student.findById(request.params.id);
  if (!student) {
    return response.status(404).json({ error: 'Student not found.' });
  }

  return response.json(student);
}));

app.put('/students/:id', asyncHandler(async (request, response) => {
  const fields = studentFields(request.body);
  if (!fields || Object.keys(fields).length === 0) {
    return response.status(400).json({ error: 'Provide a name and/or age to update.' });
  }

  const student = await Student.findByIdAndUpdate(
    request.params.id,
    { $set: fields },
    { new: true, runValidators: true },
  );
  if (!student) {
    return response.status(404).json({ error: 'Student not found.' });
  }

  return response.json(student);
}));

app.delete('/students/:id', asyncHandler(async (request, response) => {
  const student = await Student.findByIdAndDelete(request.params.id);
  if (!student) {
    return response.status(404).json({ error: 'Student not found.' });
  }

  return response.status(204).end();
}));

app.use((error, request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }

  if (error instanceof mongoose.Error.ValidationError
      || error instanceof mongoose.Error.CastError
      || error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: error.message });
  }

  console.error('Student API request failed:', error);
  return response.status(500).json({ error: 'An internal server error occurred.' });
});

if (require.main === module) {
  mongoose.connect(MONGODB_URI)
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Student API listening at http://localhost:${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Could not connect to MongoDB:', error);
      process.exitCode = 1;
    });
}

module.exports = app;
