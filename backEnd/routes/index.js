import express from "express";
import authRoutes from "./auth.routes.js";
import boardRoutes from "./board.routes.js";
import taskRoutes from "./task.routes.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = express.Router();
router.use("/auth", authRoutes);
router.use("/boards", boardRoutes);
router.use("/tasks", taskRoutes);
// Small admin-only endpoint demonstrates the role middleware.
router.get("/admin/check", requireAuth, requireRole("admin"), (req, res) => res.json({ role: req.auth.role }));
export default router;
