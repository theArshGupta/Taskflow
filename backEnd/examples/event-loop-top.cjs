// Snippet 3: at top level do not assume timeout vs immediate order.
console.log('3: sync');
setTimeout(() => console.log('3: timer'),0);
setImmediate(() => console.log('3: immediate'));
