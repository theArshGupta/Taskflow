import * as taskService from "../services/task.service.js";

export async function list(req, res, next) {
    try {
        const result = await taskService.listTasks(req.query, req.auth);
        res.set("X-Total-Count", String(result.total)).json(result.tasks);
    } catch (error) { next(error); }
}
export async function get(req, res, next) {
    try { res.json(await taskService.getTask(req.params.id, req.auth)); }
    catch (error) { next(error); }
}
export async function create(req, res, next) {
    try {
        const task = await taskService.createTask(req.body, req.auth);
        res.location(`/api/v1/tasks/${task.id}`).status(201).json(task);
    } catch (error) { next(error); }
}
export async function update(req, res, next) {
    try { res.json(await taskService.updateTask(req.params.id, req.body, req.auth)); }
    catch (error) { next(error); }
}
export async function toggleTask(req, res, next) {
    try { res.json(await taskService.toggleTask(req.params.id, req.auth)); }
    catch (error) { next(error); }
}
export async function remove(req, res, next) {
    try { await taskService.deleteTask(req.params.id, req.auth); res.status(204).end(); }
    catch (error) { next(error); }
}
export async function addComment(req, res, next) {
    try { res.status(201).json(await taskService.addComment(req.params.id, req.body, req.auth)); }
    catch (error) { next(error); }
}
export async function moveTask(req, res, next) {
    try { res.json(await taskService.moveTask(req.params.id, req.body, req.auth)); }
    catch (error) { next(error); }
}
export async function attach(req, res, next) {
    try { res.status(201).json(await taskService.attachFile(req.params.id, req.file, req.auth)); }
    catch (error) { next(error); }
}
export async function download(req, res, next) {
    try {
        const file = await taskService.getAttachment(req.params.id, req.params.attachmentId, req.auth);
        res.attachment(file.name).type("application/octet-stream").send(Buffer.from(file.buffer));
    } catch (error) { next(error); }
}
