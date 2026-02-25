import { Router } from "express";
import { agencyController } from "./agency.controller.js";

const router = Router();

router.get("/", agencyController.getAll);
router.get("/:id", agencyController.getById);
router.post("/", agencyController.create);
router.put("/:id", agencyController.update);
router.delete("/:id", agencyController.delete);

export default router;
