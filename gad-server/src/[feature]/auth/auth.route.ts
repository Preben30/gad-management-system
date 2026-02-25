import { Router } from "express";
import { authenticate } from "../../middleware/authMiddlware.js";
import { authController } from "./auth.controller.js";

const router = Router();

// Public routes
router.post("/login", authController.login);
router.post("/refresh-token", authController.refreshToken);
router.delete("/logout", authController.logout);

// Protect routes below this middleware
router.use(authenticate);
router.get("/info", authController.authInfo);

export default router;
