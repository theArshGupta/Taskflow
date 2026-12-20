import mongoose from "mongoose";

const boardSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true, maxlength: 150 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    lastTaskMovedAt: { type: Date, default: null }
}, { timestamps: true });

boardSchema.index({ members: 1 });
export default mongoose.model("Board", boardSchema);
