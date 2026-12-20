import "dotenv/config";

export const PORT = Number(process.env.PORT || 8080);
export const MONGO_URI = process.env.MONGO_URI;
export const MONGO_DATABASE = process.env.MONGO_DATABASE || "taskflow_day6";
export const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || process.env.FRONTEND_ORIGINS || "http://localhost:3000";
export const JWT_SECRET = process.env.JWT_SECRET;
export const isProduction = process.env.NODE_ENV === "production";
export const sameSite = process.env.COOKIE_SAME_SITE || "lax";
export const trustProxy = Number(process.env.TRUST_PROXY || 0);
export const refreshLifetime = 7 * 24 * 60 * 60 * 1000;

export function validateEnvironment() {
    if (!MONGO_URI) throw new Error("MONGO_URI is required");
    if (!JWT_SECRET || JWT_SECRET.length < 32 || JWT_SECRET.startsWith("replace-with")) {
        throw new Error("Set a strong JWT_SECRET of at least 32 characters");
    }
    if (!['lax', 'strict', 'none'].includes(sameSite)) throw new Error("Invalid COOKIE_SAME_SITE");
    if (sameSite === "none" && !isProduction) throw new Error("SameSite=None requires HTTPS production cookies");
    if (new URL(CLIENT_ORIGIN).origin !== CLIENT_ORIGIN) throw new Error("CLIENT_ORIGIN must be an exact origin");
    if (!Number.isInteger(trustProxy) || trustProxy < 0) throw new Error("Invalid TRUST_PROXY");
}
