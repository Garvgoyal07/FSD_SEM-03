'use strict';

const { EventEmitter } = require('node:events');

function createEventTarget() {
  const emitter = new EventEmitter();

  return {
    addEventListener(type, listener) {
      emitter.on(type, listener);
    },
    removeEventListener(type, listener) {
      emitter.off(type, listener);
    },
    dispatchEvent(event) {
      if (!event || typeof event.type !== 'string') {
        throw new TypeError('An event with a string type is required.');
      }

      event.target = this;
      return emitter.emit(event.type, event);
    },
  };
}

const button = createEventTarget();
const handleClick = (event) => {
  console.log(`Handled "${event.type}" with detail: ${event.detail}`);
};

button.addEventListener('click', handleClick);
button.dispatchEvent({ type: 'click', detail: 'button pressed' });
button.removeEventListener('click', handleClick);
