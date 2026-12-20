import mongoose from "mongoose";

export function fail(statusCode, message) {
    const error = new Error(message);
    error.statusCode = statusCode;
    throw error;
}

export function requireObject(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) fail(400, "Expected an object");
    return value;
}

export function text(value, name, max = 200, min = 1) {
    if (typeof value !== "string" || value.trim().length < min || value.trim().length > max) {
        fail(400, `Invalid ${name}`);
    }
    return value.trim();
}

export function objectId(value, name = "id") {
    if (typeof value !== "string" || !mongoose.isObjectIdOrHexString(value)) fail(400, `Invalid ${name}`);
    return new mongoose.Types.ObjectId(value);
}

export function normalizeEmail(value) {
    const email = text(value, "email", 254).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, "Invalid email");
    return email;
}

export function validatePassword(value) {
    if (typeof value !== "string" || value.length < 8 || Buffer.byteLength(value, "utf8") > 72) {
        fail(400, "Password must be at least 8 characters and at most 72 UTF-8 bytes");
    }
    return value;
}

export const statuses = ["todo", "in-progress", "done"];
export const priorities = ["low", "medium", "high"];
export function choice(value, values, name) {
    if (!values.includes(value)) fail(400, `Invalid ${name}`);
    return value;
}

export function taskFields(input, creating = false) {
    requireObject(input);
    const result = {};
    if (creating || input.title !== undefined) result.title = text(input.title, "title");
    if (input.description !== undefined) result.description = text(input.description, "description", 5000, 0);
    if (input.priority !== undefined) result.priority = choice(input.priority, priorities, "priority");
    if (input.status !== undefined) result.status = choice(input.status, statuses, "status");
    if (input.completed !== undefined) {
        if (typeof input.completed !== "boolean") fail(400, "Invalid completed");
        if (input.status !== undefined && (input.status === "done") !== input.completed) fail(400, "Conflicting status and completed");
        if (input.status === undefined) result.status = input.completed ? "done" : "todo";
    }
    if (input.dueDate !== undefined) {
        if (input.dueDate === null || input.dueDate === "") result.dueDate = null;
        else {
            if (typeof input.dueDate !== "string" || !Number.isFinite(Date.parse(input.dueDate))) fail(400, "Invalid dueDate");
            result.dueDate = new Date(input.dueDate);
            if (/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) && result.dueDate.toISOString().slice(0,10) !== input.dueDate) fail(400, "Invalid calendar date");
        }
    }
    if (input.assignee !== undefined) result.assignee = input.assignee === null ? null : objectId(input.assignee, "assignee");
    return result;
}

export function pagination(query) {
    const page = query.page === undefined ? 1 : Number(query.page);
    const limit = query.limit === undefined ? 50 : Number(query.limit);
    if (!Number.isSafeInteger(page) || page < 1 || page > 10000 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) fail(400, "Invalid pagination");
    return { skip: (page - 1) * limit, limit };
}
