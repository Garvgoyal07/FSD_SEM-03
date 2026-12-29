'use strict';

const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const connectToDatabase = require('./config/db');
const studentRoutes = require('./routes/studentRoutes');

const port = Number(process.env.PORT) || 8084;
const app = express();

app.use(express.json());

app.get('/', (request, response) => {
  response.json({
    message: 'Assignment 5 Student Records REST API',
    endpoints: {
      createStudent: 'POST /students',
      listStudents: 'GET /students',
      getStudent: 'GET /students/:id',
      updateStudent: 'PUT /students/:id',
      deleteStudent: 'DELETE /students/:id',
    },
  });
});

app.use('/students', studentRoutes);

app.use((error, request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'Request body must contain valid JSON.' });
  }

  console.error('Unhandled student API error:', error);
  return response.status(500).json({ error: 'An internal server error occurred.' });
});

if (require.main === module) {
  connectToDatabase()
    .then(() => {
      app.listen(port, () => {
        console.log(`Assignment 5 Student Records API listening at http://localhost:${port}`);
      });
    })
    .catch(() => {
      console.error('Assignment 5 startup stopped because MongoDB is unavailable.');
      process.exitCode = 1;
    });
}

module.exports = app;
