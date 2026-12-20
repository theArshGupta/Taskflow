import { connectDB, disconnectDB } from "../config/db.js";
import { validateEnvironment } from "../config/env.js";
import Task from "../models/task.model.js";
import { objectId } from "../utils/validation.utils.js";

try {
    validateEnvironment();
    await connectDB();
    await Task.init();
    const board = objectId(process.argv[2], "board id");
    const result = await Task.find({ board, status: "todo" }).sort({ dueDate: 1 }).explain("executionStats");
    console.dir({ winningPlan: result.queryPlanner.winningPlan, nReturned: result.executionStats.nReturned, totalDocsExamined: result.executionStats.totalDocsExamined, totalKeysExamined: result.executionStats.totalKeysExamined }, { depth: null });
} finally { await disconnectDB(); }
