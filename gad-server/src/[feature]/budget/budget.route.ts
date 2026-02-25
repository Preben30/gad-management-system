import { Router } from "express";
import { budgetController } from "./budget.controller.js";

const router = Router();

router.get("/", budgetController.get);
router.post("/", budgetController.createOrUpdate);

export default router;
