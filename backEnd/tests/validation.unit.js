import test from "node:test";
import assert from "node:assert/strict";
import { normalizeEmail, taskFields, objectId, validatePassword, pagination } from "../utils/validation.utils.js";

test("email normalization", () => assert.equal(normalizeEmail(" RAHUL@example.com "), "rahul@example.com"));
test("reject operator object as email", () => assert.throws(() => normalizeEmail({ $ne: null }), { statusCode: 400 }));
test("reject invalid ObjectId", () => assert.throws(() => objectId("bad"), { statusCode: 400 }));
test("completed compatibility", () => assert.deepEqual(taskFields({ completed: true }), { status: "done" }));
test("prevent mass assignment", () => assert.deepEqual(taskFields({ title: "Task", createdBy: "fake", role: "admin" }), { title: "Task" }));
test("reject conflicting status", () => assert.throws(() => taskFields({ completed: true, status: "todo" }), { statusCode: 400 }));
test("reject weak password", () => assert.throws(() => validatePassword("short"), { statusCode: 400 }));
test("pagination is bounded", () => assert.throws(() => pagination({ limit: 10000 }), { statusCode: 400 }));

test("reject invalid calendar date", () => assert.throws(() => taskFields({dueDate:"2030-02-30"}), {statusCode:400}));
