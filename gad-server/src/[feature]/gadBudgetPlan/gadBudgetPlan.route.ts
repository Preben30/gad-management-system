import { Router } from "express";
import { gadBudgetPlanController } from "./gadBudgetPlan.controller.js";

const router = Router();

router.get("/", gadBudgetPlanController.getAll);
router.get("/:id", gadBudgetPlanController.getById);
router.post("/", gadBudgetPlanController.create);
router.put("/:id", gadBudgetPlanController.update);
router.delete("/:id", gadBudgetPlanController.delete);

export default router;
