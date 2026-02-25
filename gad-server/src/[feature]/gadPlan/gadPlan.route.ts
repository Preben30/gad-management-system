import { Router } from "express";
import { authenticate } from "../../middleware/authMiddlware.js";
import { gadPlanController } from "./gadPlan.controller.js";

const router = Router();

// Protect routes below this middleware
router.use(authenticate);
router.get("/", gadPlanController.getAll);
router.get("/:id", gadPlanController.getById);
router.post("/", gadPlanController.create);
router.put("/:id", gadPlanController.update);
router.delete("/:id", gadPlanController.delete);

router.get("/status/:status", gadPlanController.getByStatus);

router.post("/ai/generate-one", gadPlanController.generateOne);
router.post("/ai/generate-one-v2", gadPlanController.generateOneV2);

export default router;
