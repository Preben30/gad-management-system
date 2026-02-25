// assessment.route.ts
import { Router } from "express";
import { assessmentController } from "./assessment.controller.js";

const router = Router();

// Define routes for assessment endpoints
router.get("/", assessmentController.getAll); // Get all assessments
router.get("/:id", assessmentController.getById); // Get assessment by ID
router.post("/", assessmentController.create); // Create a new assessment
router.put("/:id", assessmentController.update); // Update an existing assessment
router.delete("/:id", assessmentController.delete); // Delete an assessment

export default router;
