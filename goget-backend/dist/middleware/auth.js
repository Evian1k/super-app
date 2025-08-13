"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.optionalAuth = optionalAuth;
exports.requireAuth = requireAuth;
const jwt_1 = require("../lib/jwt");
function optionalAuth(req, _res, next) {
    const header = req.headers["authorization"] || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : undefined;
    if (token) {
        const payload = (0, jwt_1.verifyToken)(token);
        if (payload)
            req.user = payload;
    }
    next();
}
function requireAuth(req, res, next) {
    const header = req.headers["authorization"] || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : undefined;
    if (!token)
        return res.status(401).json({ error: "Unauthorized" });
    const payload = (0, jwt_1.verifyToken)(token || "");
    if (!payload)
        return res.status(401).json({ error: "Invalid token" });
    req.user = payload;
    next();
}
