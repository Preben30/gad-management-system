import { Router } from "express";
import { budgetSourceController } from "./budgetSource.controller.js";

const router = Router();

router.get("/", budgetSourceController.getAll);
router.get("/:id", budgetSourceController.getById);
router.post("/", budgetSourceController.create);
router.put("/:id", budgetSourceController.update);
router.delete("/:id", budgetSourceController.delete);

export default router;
