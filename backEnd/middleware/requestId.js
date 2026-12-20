import { randomUUID } from 'node:crypto';
import { logger } from '../config/logger.js';
export default function requestId(req, res, next) {
    req.id = randomUUID();
    res.setHeader('X-Request-Id', req.id);
    const start = process.hrtime.bigint();
    res.on('finish', () => {
        logger.info({requestId:req.id, method:req.method, path:req.originalUrl.split("?")[0],
            status:res.statusCode, durationMs:Number(process.hrtime.bigint() - start) / 1e6}, 'HTTP request');
    });
    next();
}
