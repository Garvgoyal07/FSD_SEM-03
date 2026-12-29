'use strict';

console.log('Synchronous: script started');

setTimeout(() => {
  console.log('Timer: setTimeout callback');
}, 0);

setImmediate(() => {
  console.log('Check phase: setImmediate callback');
});

process.nextTick(() => {
  console.log('Next tick: process.nextTick callback');
});

console.log('Synchronous: script finished');
console.log('The relative order of the timer and immediate may vary.');
