import { Router } from "express";
import { gadActivityController } from "./gadActivity.controller.js";

const router = Router();

router.get("/", gadActivityController.getAll);
router.get("/gad-plan/:gadPlanId", gadActivityController.getAllByGadPlanId);
router.get("/:id", gadActivityController.getById);
router.post("/", gadActivityController.create);
router.put("/:id", gadActivityController.update);
router.patch("/:id/status", gadActivityController.updateStatus);
router.delete("/:id", gadActivityController.delete);
router.post("/ai/generate-one", gadActivityController.generateOne);
router.post("/ai/generate-multiple", gadActivityController.generateMultiple);
router.post("/ai/generate-one-v2", gadActivityController.generateOneV2);
router.post(
	"/ai/generate-multiple-v2",
	gadActivityController.generateMultipleV2,
);

export default router;
