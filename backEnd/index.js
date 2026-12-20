import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { PORT, trustProxy, validateEnvironment } from './config/env.js';
import { corsOptions, securityHeaders } from './config/security.js';
import { logger } from './config/logger.js';
import requestId from './middleware/requestId.js';
import { notFound, errorHandler } from './middleware/errors.js';
import apiRoutes from './routes/index.js';
import connectDB, { disconnectDB } from './config/db.js';
import Task from './models/task.model.js';
import Board from './models/board.model.js';
import User from './models/user.model.js';
import Session from './models/session.model.js';

const app = express();
const directory = path.dirname(fileURLToPath(import.meta.url));
app.set('trust proxy', trustProxy);
app.use(requestId);
app.use(securityHeaders);
app.use(cors(corsOptions));
app.use(express.json({limit:'100kb'}));
app.use(cookieParser());
app.use(mongoSanitize());
app.use('/api/v1',(req,res,next) => { res.set('Cache-Control','no-store'); next(); });
app.get('/',(req,res) => res.send('API is running...'));
app.get('/openapi.yaml',(req,res) => res.type('text/yaml').sendFile(path.join(directory,'openapi.yaml')));
app.use('/static',express.static(path.join(directory,'public')));
app.use('/api/v1',apiRoutes);
app.use(notFound);
app.use(errorHandler);

export function createTaskServer() { return {server: createServer(app)}; }
export async function initializeDatabase() {
    // Never expose legacy tasks with no authenticated owner/board.
    if (await Task.collection.findOne({$or:[{board:{$exists:false}},{createdBy:{$exists:false}}]})) {
        throw new Error('Legacy Day 5 tasks detected. Select a new MONGO_DATABASE or migrate explicitly.');
    }
    await Promise.all([User.init(),Board.init(),Task.init(),Session.init()]);
}
async function startServer() {
    validateEnvironment();
    await connectDB();
    await initializeDatabase();
    const {server} = createTaskServer();
    server.listen(PORT,'0.0.0.0',() => logger.info({port:PORT},'Server running'));
    let shuttingDown = false;
    function shutdown(signal) {
        if (shuttingDown) return;
        shuttingDown = true;
        logger.info({signal},'Closing HTTP server and MongoDB');
        const timeout = setTimeout(() => process.exit(1),10000);
        timeout.unref();
        server.close(async () => {
            try { await disconnectDB(); clearTimeout(timeout); process.exit(0); }
            catch (error) { logger.error({name:error.name},'MongoDB disconnect failed'); process.exit(1); }
        });
    }
    process.on('SIGTERM',() => shutdown('SIGTERM'));
    process.on('SIGINT',() => shutdown('SIGINT'));
    server.on('error',error => { logger.error({name:error.name},'HTTP server failed'); shutdown('server error'); });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    startServer().catch(async error => {
        logger.error({message:error.message},'Server startup failed');
        try { await disconnectDB(); } finally { process.exit(1); }
    });
}
export default app;
