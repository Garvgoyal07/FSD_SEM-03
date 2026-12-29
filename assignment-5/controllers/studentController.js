'use strict';

const Student = require('../models/Student');

const STUDENT_FIELDS = ['name', 'email', 'age', 'course', 'enrollmentDate'];
const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

function readStudentFields(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return null;
  }

  const fields = {};
  for (const field of STUDENT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      fields[field] = body[field];
    }
  }

  return fields;
}

function isValidStudentId(id) {
  return OBJECT_ID_PATTERN.test(id);
}

function handleControllerError(error, response, next) {
  if (error.code === 11000) {
    return response.status(400).json({ error: 'A student with this email already exists.' });
  }
  if (error.name === 'ValidationError') {
    return response.status(400).json({ error: error.message });
  }

  return next(error);
}

exports.createStudent = async (request, response, next) => {
  const fields = readStudentFields(request.body);
  if (!fields) {
    return response.status(400).json({ error: 'A JSON object with student fields is required.' });
  }

  try {
    const student = await Student.create(fields);
    return response.status(201).json(student);
  } catch (error) {
    return handleControllerError(error, response, next);
  }
};

exports.getStudents = async (request, response, next) => {
  const filter = {};
  if (request.query.minAge !== undefined) {
    const value = request.query.minAge;
    const minAge = typeof value === 'string' ? Number(value) : NaN;
    if (typeof value !== 'string' || value.trim() === '' || !Number.isFinite(minAge) || minAge < 0) {
      return response.status(400).json({ error: 'minAge must be a non-negative number.' });
    }
    filter.age = { $gte: minAge };
  }

  try {
    const students = await Student.find(filter);
    return response.json(students);
  } catch (error) {
    return next(error);
  }
};

exports.getStudentById = async (request, response, next) => {
  if (!isValidStudentId(request.params.id)) {
    return response.status(400).json({ error: 'Invalid student ID.' });
  }

  try {
    const student = await Student.findById(request.params.id);
    if (!student) {
      return response.status(404).json({ error: 'Student not found.' });
    }
    return response.json(student);
  } catch (error) {
    return handleControllerError(error, response, next);
  }
};

exports.updateStudent = async (request, response, next) => {
  if (!isValidStudentId(request.params.id)) {
    return response.status(400).json({ error: 'Invalid student ID.' });
  }

  const fields = readStudentFields(request.body);
  if (!fields) {
    return response.status(400).json({ error: 'A JSON object with student fields is required.' });
  }
  if (Object.keys(fields).length === 0) {
    return response.status(400).json({ error: 'At least one student field must be provided.' });
  }

  try {
    const student = await Student.findByIdAndUpdate(
      request.params.id,
      { $set: fields },
      { new: true, runValidators: true },
    );
    if (!student) {
      return response.status(404).json({ error: 'Student not found.' });
    }
    return response.json(student);
  } catch (error) {
    return handleControllerError(error, response, next);
  }
};

exports.deleteStudent = async (request, response, next) => {
  if (!isValidStudentId(request.params.id)) {
    return response.status(400).json({ error: 'Invalid student ID.' });
  }

  try {
    const student = await Student.findByIdAndDelete(request.params.id);
    if (!student) {
      return response.status(404).json({ error: 'Student not found.' });
    }
    return response.status(204).end();
  } catch (error) {
    return handleControllerError(error, response, next);
  }
};
