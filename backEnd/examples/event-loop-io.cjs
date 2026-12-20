const fs = require('node:fs');
// Snippet 2: inside an I/O callback, immediate normally precedes the zero-delay timer.
fs.readFile(__filename,() => {
    console.log('2: I/O');
    setTimeout(() => console.log('2: timer'),0);
    setImmediate(() => console.log('2: immediate'));
    process.nextTick(() => console.log('2: nextTick'));
});
