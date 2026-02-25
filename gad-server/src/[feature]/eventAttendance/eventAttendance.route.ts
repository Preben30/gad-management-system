import { Router } from "express";
import { authenticate } from "../../middleware/authMiddlware.js";
import { eventAttendanceController } from "./eventAttendance.controller.js";

const router = Router();

// PUBLIC routes (no authentication) - MUST be before authenticate middleware
router.get(
	"/register/:registrationLink",
	eventAttendanceController.getEventByLink,
);
router.post(
	"/register/:registrationLink",
	eventAttendanceController.registerAsGuest,
);

// Protect all remaining routes with authentication
router.use(authenticate);

// Statistics (must be before :id route)
router.get("/statistics", eventAttendanceController.getStatistics);

// Special routes
router.post("/register", eventAttendanceController.register);
router.post("/mark", eventAttendanceController.markAttendance);
router.get("/my-attendances", eventAttendanceController.getMyAttendances);
router.get("/event/:eventId", eventAttendanceController.getByEventId);

// CRUD operations
router.get("/", eventAttendanceController.getAll);
router.get("/:id", eventAttendanceController.getById);
router.put("/:id", eventAttendanceController.update);
router.delete("/:id", eventAttendanceController.delete);

export default router;
