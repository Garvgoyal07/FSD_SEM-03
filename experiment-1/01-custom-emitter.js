'use strict';

const { EventEmitter } = require('node:events');

const events = new EventEmitter();

events.on('greet', (name) => {
  console.log(`Hello, ${name}!`);
});

events.on('exit', (code) => {
  console.log(`The custom "exit" event was received with code ${code}.`);
});

events.emit('greet', 'Node.js');
events.emit('exit', 0);
