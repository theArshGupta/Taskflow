import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomBytes, createHash } from "node:crypto";
import User from "../models/user.model.js";
import Session from "../models/session.model.js";
import { JWT_SECRET, refreshLifetime } from "../config/env.js";
import { fail, normalizeEmail, requireObject, text, validatePassword } from "../utils/validation.utils.js";

export function sanitizeUser(user) {
    return { id: user._id.toString(), name: user.name, email: user.email, role: user.role };
}

export function hashToken(token) {
    return createHash("sha256").update(token).digest("hex");
}

export function createAccessToken(user, sessionId) {
    return jwt.sign({ sub: user._id.toString(), sid: sessionId.toString() }, JWT_SECRET, {
        algorithm: "HS256", expiresIn: "15m", issuer: "taskflow", audience: "taskflow-api"
    });
}

async function createSession(user) {
    const refreshToken = randomBytes(32).toString("hex");
    const session = await Session.create({ user: user._id, tokenHash: hashToken(refreshToken), expiresAt: new Date(Date.now() + refreshLifetime) });
    return { user: sanitizeUser(user), accessToken: createAccessToken(user, session._id), refreshToken };
}

export async function registerUser(input) {
    requireObject(input);
    const name = text(input.name, "name", 100);
    const email = normalizeEmail(input.email);
    const password = validatePassword(input.password);
    if (await User.findOne({ email })) fail(409, "Email already registered");
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash, role: "member" });
    return createSession(user);
}

export async function authenticateUser(input) {
    requireObject(input);
    const email = normalizeEmail(input.email);
    const password = validatePassword(input.password);
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) fail(401, "Invalid email or password");
    return createSession(user);
}

export async function refreshSession(token) {
    if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) fail(401, "Invalid refresh token");
    const refreshToken = randomBytes(32).toString("hex");
    // Match and replace in one atomic operation. Old token cannot be used again.
    const session = await Session.findOneAndUpdate(
        { tokenHash: hashToken(token), expiresAt: { $gt: new Date() } },
        { $set: { tokenHash: hashToken(refreshToken) } },
        { new: true }
    );
    if (!session) fail(401, "Refresh session expired or invalid");
    const user = await User.findById(session.user);
    if (!user) { await Session.deleteOne({ _id: session._id }); fail(401, "User not found"); }
    return { user: sanitizeUser(user), accessToken: createAccessToken(user, session._id), refreshToken };
}

export async function logoutUser(token) {
    if (typeof token === "string" && /^[a-f0-9]{64}$/.test(token)) {
        await Session.deleteOne({ tokenHash: hashToken(token) });
    }
}
