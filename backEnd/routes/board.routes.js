import express from "express";
import { createBoard, getBoards, getBoard, addMember, getBoardStats } from "../controllers/board.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validateId } from "../middleware/validate.js";

const router = express.Router();
router.use(requireAuth);
router.get("/", getBoards);
router.post("/", createBoard);
router.get("/:id/stats", validateId, getBoardStats);
router.post("/:id/members", validateId, addMember);
router.get("/:id", validateId, getBoard);
export default router;
