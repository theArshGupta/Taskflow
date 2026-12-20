import { logger } from '../config/logger.js';
export class ApiError extends Error {
    constructor(status, code, message, fields) {
        super(message);
        this.status = status;
        this.code = code;
        this.fields = fields;
    }
}
export function notFound(req, res, next) {
    next(new ApiError(404, 'NOT_FOUND', 'Route not found.'));
}
export function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);
    let status = err.statusCode || err.status || 500;
    let code = typeof err.code === 'string' ? err.code : (status >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR');
    let message = err.message;
    if (err.code === 11000) {
        status = 409; code = 'DUPLICATE_VALUE'; message = 'Duplicate value.';
    } else if (err.name === 'ValidationError' || err.name === 'CastError') {
        status = 400; code = 'VALIDATION_ERROR'; message = 'Invalid request fields.';
    } else if (err.name === 'MulterError') {
        status = 400;
        code = 'UPLOAD_ERROR';
        message = err.code === 'LIMIT_FILE_SIZE' ? 'File must be at most 2 MB.' : 'Upload exactly one file using the file field.';
    } else if (err.type === 'entity.too.large') {
        status = 413; code = 'BODY_TOO_LARGE'; message = 'JSON body is too large.';
    } else if (err.type === 'entity.parse.failed') {
        status = 400; code = 'INVALID_JSON'; message = 'Request body is not valid JSON.';
    }
    if (status >= 500) {
        logger.error({requestId:req.id, name:err.name, code:err.code}, 'Request failed');
        code = 'INTERNAL_ERROR'; message = 'Something went wrong.';
    }
    const error = {code, message};
    if (err.fields) error.fields = err.fields;
    res.status(status).json({error});
}
