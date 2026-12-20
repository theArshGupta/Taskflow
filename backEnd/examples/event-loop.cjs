// CommonJS is deliberate: top-level ESM executes in a microtask and can change the order.
// Snippet 1: predict A D C B E (nextTick precedes promise microtasks in this CJS context).
console.log('1: A');
setTimeout(() => console.log('1: E timer'),0);
Promise.resolve().then(() => console.log('1: B promise'));
process.nextTick(() => console.log('1: C nextTick'));
console.log('1: D');
