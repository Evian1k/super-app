"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
function errorHandler(err, _req, res, _next) {
    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';
    const details = err.details || undefined;
    // eslint-disable-next-line no-console
    if (process.env.NODE_ENV !== 'test')
        console.error(err);
    res.status(status).json({ error: { message, details } });
}
