import Task from '../models/task.model.js';

// Return the same task shape expected by the frontend, never file contents.
export function toTask(document) {
    const task = document.toObject ? document.toObject() : document;
    return {
        id: String(task._id), _id: String(task._id), title: task.title,
        description: task.description, priority: task.priority, status: task.status,
        completed: task.status === 'done', dueDate: task.dueDate,
        board: task.board, assignee: task.assignee, createdBy: task.createdBy,
        createdAt: task.createdAt, updatedAt: task.updatedAt,
        comments: task.comments || [],
        attachments: (task.attachments || []).map(file => ({
            id: String(file._id), name: file.name, size: file.size,
            type: file.mimeType, mimeType: file.mimeType, createdAt: file.createdAt
        }))
    };
}

// Callers must supply the board/ownership filters established by the service.
export async function findAll(filter, {skip, limit}) {
    const tasks = await Task.find(filter).select('-attachments.buffer')
        .sort({dueDate: 1, _id: 1}).skip(skip).limit(limit).lean();
    const total = await Task.countDocuments(filter);
    return {tasks: tasks.map(toTask), total};
}
export function findById(id, session = null) {
    return Task.findById(id).select('-attachments.buffer').session(session);
}
export function insert(fields) { return Task.create(fields); }
export function update(filter, changes, session = null) {
    return Task.findOneAndUpdate(filter, {$set: changes}, {new: true, runValidators: true, session})
        .select('-attachments.buffer');
}
export function remove(filter) { return Task.deleteOne(filter); }
export function addComment(filter, comment) {
    return Task.findOneAndUpdate({...filter, 'comments.199': {$exists: false}},
        {$push: {comments: comment}}, {new: true, runValidators: true}).select('-attachments.buffer');
}
export function addAttachment(filter, attachment) {
    return Task.findOneAndUpdate({...filter, 'attachments.4': {$exists: false}},
        {$push: {attachments: attachment}}, {new: true, runValidators: true}).select('-attachments.buffer');
}
export async function findFile(filter, attachmentId) {
    // Match the requested attachment and the authorized board before reading buffers.
    const document = await Task.findOne({...filter, 'attachments._id': attachmentId})
        .select('+attachments.buffer');
    return document && document.attachments.id(attachmentId);
}
