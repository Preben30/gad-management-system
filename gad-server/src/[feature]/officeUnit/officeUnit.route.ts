import { Router } from "express";
import { officeUnitController } from "./officeUnit.controller.js";

const router = Router();

router.get("/", officeUnitController.getAll);
router.get("/:id", officeUnitController.getById);
router.post("/", officeUnitController.create);
router.put("/:id", officeUnitController.update);
router.delete("/:id", officeUnitController.delete);

export default router;
