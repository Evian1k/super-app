"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
exports.optionalAuth = optionalAuth;
const jwt_1 = require("@utils/jwt");
function requireAuth(req, res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token)
        return res.status(401).json({ error: { message: 'Unauthorized' } });
    try {
        const payload = (0, jwt_1.verifyToken)(token);
        req.auth = payload;
        next();
    }
    catch {
        return res.status(401).json({ error: { message: 'Invalid token' } });
    }
}
function optionalAuth(req, _res, next) {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (token) {
        try {
            const payload = (0, jwt_1.verifyToken)(token);
            req.auth = payload;
        }
        catch {
            // ignore
        }
    }
    next();
}
