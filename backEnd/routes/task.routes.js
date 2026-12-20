import express from "express";
import { list, get, create, update, toggleTask, remove, addComment, moveTask, attach, download } from "../controllers/task.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { validateId, validateBody } from "../middleware/validate.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();
router.use(requireAuth);
router.get("/", list);
router.post("/", validateBody, create);
router.get("/:id", validateId, get);
router.patch("/:id", validateId, validateBody, update);
router.delete("/:id", validateId, remove);
router.patch("/:id/toggle", validateId, toggleTask);
router.post("/:id/comments", validateId, addComment);
router.patch("/:id/move", validateId, moveTask);
router.post("/:id/attachments", validateId, upload.single("file"), attach);
router.get("/:id/attachments/:attachmentId", validateId, download);
export default router;
