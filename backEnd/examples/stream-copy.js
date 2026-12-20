import { createReadStream, createWriteStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import path from 'node:path';
const [input,output] = process.argv.slice(2);
if (!input || !output || path.resolve(input) === path.resolve(output)) throw new Error('Usage: node stream-copy.js input output (different files)');
await pipeline(createReadStream(input),createWriteStream(output,{flags:'wx'}));
console.log('Copied in chunks with backpressure.');
