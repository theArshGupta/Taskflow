import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { CLIENT_ORIGIN, isProduction, sameSite, refreshLifetime } from "./env.js";

export const securityHeaders = helmet();
export const corsOptions = {
    origin: CLIENT_ORIGIN,
    credentials: true,
    exposedHeaders: ["Location", "X-Total-Count", "X-Request-Id"]
};
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: { code: "RATE_LIMIT", message: "Too many authentication requests" } }
});
export const refreshCookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite,
    path: "/api/v1/auth",
    maxAge: refreshLifetime
};
