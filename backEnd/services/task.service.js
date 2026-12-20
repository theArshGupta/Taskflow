import mongoose from "mongoose";
import * as repository from "../data/taskRepository.js";
import { toTask } from "../data/taskRepository.js";
import Board from "../models/board.model.js";
import { getMemberBoard } from "./board.service.js";
import { fail, objectId, taskFields, pagination, choice, statuses, priorities, text, requireObject } from "../utils/validation.utils.js";

async function findTask(id, auth, session = null) {
    const task = await repository.findById(objectId(id), session);
    if (!task) fail(404, "Task not found");
    const board = await getMemberBoard(task.board, auth, session);
    return { task, board };
}

function checkEditPermission(task, auth) {
    if (task.createdBy.toString() !== auth.sub && String(task.assignee) !== auth.sub && auth.role !== "admin") {
        fail(403, "Only creator, assignee or admin can edit this task");
    }
}

function checkAssignee(board, assignee) {
    if (assignee && !board.members.some(member => member.toString() === String(assignee))) fail(400, "Assignee must be a board member");
}

export async function listTasks(query, auth) {
    const filter = {};
    if (query.board !== undefined) {
        const board = await getMemberBoard(query.board, auth);
        filter.board = board._id;
    } else {
        const boards = await Board.find({ members: auth.sub }).select("_id").lean();
        filter.board = { $in: boards.map(board => board._id) };
    }
    if (query.status !== undefined) filter.status = choice(query.status, statuses, "status");
    if (query.priority !== undefined) filter.priority = choice(query.priority, priorities, "priority");
    const { skip, limit } = pagination(query);
    return repository.findAll(filter, { skip, limit });
}

export async function getTask(id, auth) {
    const { task } = await findTask(id, auth);
    return toTask(task);
}

export async function createTask(input, auth) {
    requireObject(input);
    const board = await getMemberBoard(input.board, auth);
    const fields = taskFields(input, true);
    checkAssignee(board, fields.assignee);
    const task = await repository.insert({ ...fields, board: board._id, createdBy: auth.sub });
    return toTask(task);
}

// Include observed ownership and board in the write filter to avoid stale authorization after a concurrent move.
function editFilter(task, auth) {
    const filter = { _id: task._id, board: task.board };
    if (auth.role !== "admin") filter.$or = [{ createdBy: auth.sub }, { assignee: auth.sub }];
    return filter;
}

export async function updateTask(id, input, auth) {
    const { task, board } = await findTask(id, auth);
    checkEditPermission(task, auth);
    requireObject(input);
    if (input.board !== undefined) fail(400, "Use the move endpoint to change boards");
    const fields = taskFields(input);
    checkAssignee(board, fields.assignee);
    if (!Object.keys(fields).length) fail(400, "No editable fields provided");
    const updated = await repository.update(editFilter(task, auth), fields);
    if (!updated) fail(409, "Task changed; retry your request");
    return toTask(updated);
}

export async function toggleTask(id, auth) {
    const { task } = await findTask(id, auth);
    checkEditPermission(task, auth);
    const filter = { ...editFilter(task, auth), status: task.status };
    const status = task.status === "done" ? "todo" : "done";
    const updated = await repository.update(filter, { status });
    if (!updated) fail(409, "Task changed; retry your request");
    return toTask(updated);
}

export async function deleteTask(id, auth) {
    const { task } = await findTask(id, auth);
    if (task.createdBy.toString() !== auth.sub && auth.role !== "admin") fail(403, "Only creator or admin can delete this task");
    const filter = { _id: task._id, board: task.board };
    if (auth.role !== "admin") filter.createdBy = auth.sub;
    if (!(await repository.remove(filter)).deletedCount) fail(409, "Task changed; retry your request");
}

export async function addComment(id, input, auth) {
    requireObject(input);
    const { task } = await findTask(id, auth);
    const comment = { text: text(input.text, "comment", 1000), author: auth.sub };
    const updated = await repository.addComment({ _id: task._id, board: task.board }, comment);
    if (!updated) fail(409, "Comment limit reached or task changed");
    return toTask(updated);
}

export async function moveTask(id, input, auth) {
    requireObject(input);
    const targetId = objectId(input.board, "destination board");
    return mongoose.connection.transaction(async session => {
        const { task, board } = await findTask(id, auth, session);
        checkEditPermission(task, auth);
        const target = await getMemberBoard(targetId, auth, session);
        if (board._id.equals(target._id)) return toTask(task);
        const changes = { board: target._id };
        if (task.assignee && !target.members.some(member => member.equals(task.assignee))) changes.assignee = null;
        const moved = await repository.update(editFilter(task, auth), changes, session);
        if (!moved) fail(409, "Task changed; retry your request");
        // Update both boards as part of the same all-or-nothing operation.
        const movedAt = new Date();
        await Board.updateMany({ _id: { $in: [board._id, target._id] } }, { $set: { lastTaskMovedAt: movedAt } }, { session });
        return toTask(moved);
    });
}

export async function attachFile(id, file, auth) {
    const { task } = await findTask(id, auth);
    checkEditPermission(task, auth);
    if (!file) fail(400, "File required");
    const attachment = { name: text(file.originalname, "file name", 255), mimeType: file.mimetype, size: file.size, buffer: file.buffer };
    const updated = await repository.addAttachment(editFilter(task, auth), attachment);
    if (!updated) fail(409, "Attachment limit reached or task changed");
    return toTask(updated);
}

export async function getAttachment(id, attachmentId, auth) {
    const { task } = await findTask(id, auth);
    const attachment = await repository.findFile({ _id: task._id, board: task.board }, objectId(attachmentId, "attachment id"));
    if (!attachment) fail(404, "Attachment not found");
    return attachment;
}
