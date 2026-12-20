import mongoose from "mongoose";
import { statuses, priorities } from "../utils/validation.utils.js";

const commentSchema = new mongoose.Schema({
    text: { type: String, required: true, maxlength: 1000 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

const attachmentSchema = new mongoose.Schema({
    name: { type: String, required: true, maxlength: 255 },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true, min: 0, max: 2 * 1024 * 1024 },
    buffer: { type: Buffer, select: false }
}, { timestamps: true });

const taskSchema = new mongoose.Schema({
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 5000 },
    status: { type: String, enum: statuses, default: "todo" },
    priority: { type: String, enum: priorities, default: "medium" },
    dueDate: { type: Date, default: null },
    board: { type: mongoose.Schema.Types.ObjectId, ref: "Board", required: true },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    comments: { type: [commentSchema], default: [] },
    attachments: { type: [attachmentSchema], default: [] }
}, { timestamps: true });

taskSchema.index({ board: 1, status: 1, dueDate: 1 });
taskSchema.virtual("completed").get(function () { return this.status === "done"; });
export default mongoose.model("Task", taskSchema);
