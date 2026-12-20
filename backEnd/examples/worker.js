import { Worker, isMainThread, parentPort } from 'node:worker_threads';
if (isMainThread) {
    const worker = new Worker(new URL(import.meta.url));
    worker.on('message',result => console.log('Worker result:',result));
} else {
    let total = 0;
    for (let i = 0; i < 1000000; i++) total += i;
    parentPort.postMessage(total);
}
