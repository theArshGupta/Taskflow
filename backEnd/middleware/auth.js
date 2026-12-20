import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import Session from "../models/session.model.js";
import { JWT_SECRET, CLIENT_ORIGIN } from "../config/env.js";
import { fail } from "../utils/validation.utils.js";

export async function requireAuth(req, res, next) {
    try {
        const header = req.headers.authorization || "";
        if (!header.startsWith("Bearer ")) fail(401, "Access token required");
        let payload;
        try {
            payload = jwt.verify(header.slice(7), JWT_SECRET, {
                algorithms: ["HS256"], issuer: "taskflow", audience: "taskflow-api"
            });
        } catch { fail(401, "Invalid or expired access token"); }
        const session = await Session.exists({ _id: payload.sid, user: payload.sub, expiresAt: { $gt: new Date() } });
        const user = await User.findById(payload.sub);
        if (!session || !user) fail(401, "Session no longer valid");
        req.auth = { sub: user._id.toString(), role: user.role };
        next();
    } catch (error) { next(error); }
}

export function requireRole(role) {
    return function (req, res, next) {
        if (!req.auth || req.auth.role !== role) return next(Object.assign(new Error("Forbidden"), { statusCode: 403 }));
        next();
    };
}

// Browser cookie requests must originate from our frontend. Non-browser API clients may omit Origin.
export function requireTrustedOrigin(req, res, next) {
    if (req.headers.origin && req.headers.origin !== CLIENT_ORIGIN) {
        return next(Object.assign(new Error("Untrusted origin"), { statusCode: 403 }));
    }
    // Reject browser requests with a cross-site fetch context and no Origin.
    if (!req.headers.origin && req.headers["sec-fetch-site"] === "cross-site") {
        return next(Object.assign(new Error("Untrusted origin"), { statusCode: 403 }));
    }
    next();
}
