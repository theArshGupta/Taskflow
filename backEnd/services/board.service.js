import Board from "../models/board.model.js";
import User from "../models/user.model.js";
import Task from "../models/task.model.js";
import { fail, objectId, requireObject, text } from "../utils/validation.utils.js";

export async function getMemberBoard(id, auth, session = null) {
    const board = await Board.findById(objectId(String(id), "board id")).session(session);
    if (!board) fail(404, "Board not found");
    if (!board.members.some(member => member.toString() === auth.sub)) fail(403, "Board membership required");
    return board;
}

export async function createBoard(input, auth) {
    requireObject(input);
    return Board.create({ name: text(input.name, "board name", 150), createdBy: auth.sub, members: [auth.sub] });
}

export async function getBoards(auth) {
    return Board.find({ members: auth.sub }).sort({ createdAt: -1 }).lean();
}

export async function addMember(boardId, input, auth) {
    requireObject(input);
    const board = await getMemberBoard(boardId, auth);
    if (board.createdBy.toString() !== auth.sub && auth.role !== "admin") fail(403, "Only board owner or admin can add members");
    const userId = objectId(input.userId, "userId");
    if (!(await User.exists({ _id: userId }))) fail(404, "User not found");
    return Board.findByIdAndUpdate(board._id, { $addToSet: { members: userId } }, { new: true, runValidators: true });
}

export async function getBoardStats(boardId, auth) {
    const board = await getMemberBoard(boardId, auth);
    // Date-only deadlines become overdue on the following UTC calendar day.
    const today = new Date();
    today.setUTCHours(0,0,0,0);
    const [stats] = await Task.aggregate([
        { $match: { board: board._id } },
        { $facet: {
            byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { _id: 1 } }],
            overdue: [{ $match: { dueDate: { $type: "date", $lt: today }, status: { $ne: "done" } } }, { $count: "count" }],
            byAssignee: [
                { $group: { _id: "$assignee", count: { $sum: 1 } } },
                { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
                { $unwind: { path: "$user", preserveNullAndEmptyArrays: true } },
                { $project: { _id: 0, assignee: "$_id", name: { $ifNull: ["$user.name", "Unassigned"] }, count: 1 } },
                { $sort: { count: -1 } }
            ]
        } }
    ]);
    const byStatus = { todo: 0, "in-progress": 0, done: 0 };
    for (const entry of stats.byStatus) byStatus[entry._id] = entry.count;
    return { byStatus, overdue: stats.overdue[0]?.count || 0, byAssignee: stats.byAssignee };
}
