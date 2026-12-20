import express from "express";
import { register, login, refresh, logout } from "../controllers/auth.controller.js";
import { requireTrustedOrigin } from "../middleware/auth.js";
import { authLimiter } from "../config/security.js";

const router = express.Router();
router.use(authLimiter, requireTrustedOrigin);
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);
export default router;
