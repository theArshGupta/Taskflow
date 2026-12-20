import http from 'node:http';
import { EventEmitter } from 'node:events';
const events = new EventEmitter();
events.on('request',method => console.log(method));
const server = http.createServer((req,res) => {
    events.emit('request',req.method);
    const body = Buffer.from(JSON.stringify({message:'Hello from Node'}));
    res.writeHead(200,{'Content-Type':'application/json','Content-Length':body.length});
    res.end(body);
});
server.listen(8081,() => console.log('Native HTTP on 8081'));
process.on('SIGTERM',() => server.close());
