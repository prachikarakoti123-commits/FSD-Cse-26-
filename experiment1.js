// experiment1a.js
const EventEmitter = require('events');

const emitter = new EventEmitter();

// Create greet event
emitter.on('greet', () => {
    console.log("Hello! Welcome to Node.js");
});

// Create exit event
emitter.on('exit', () => {
    console.log("Exiting the program...");
});

// Trigger events
emitter.emit('greet');
emitter.emit('exit');

// experiment1b.js
const EventEmitter = require('events');

const button = new EventEmitter();

// Click event
button.on('click', () => {
    console.log("Button clicked!");
});

// Mouseover event
button.on('mouseover', () => {
    console.log("Mouse is over the button!");
});

// Trigger events
button.emit('click');
button.emit('mouseover');

//experiment1c.js
console.log("Start");

setTimeout(() => {
    console.log("setTimeout executed");
}, 0);

setImmediate(() => {
    console.log("setImmediate executed");
});

process.nextTick(() => {
    console.log("nextTick executed");
});

console.log("End");


