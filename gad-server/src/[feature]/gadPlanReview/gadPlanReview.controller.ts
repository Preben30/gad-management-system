import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import { updateGadPlanStatusSchema } from "./gadPlanReview.schema.js";
import { gadPlanReviewService } from "./gadPlanReview.service.js";

export const gadPlanReviewController = {
	// Get pending GAD plans
	getPending: async (_req: Request, res: Response) => {
		try {
			const plans = await gadPlanReviewService.getPendingPlans();
			res.json(
				successResponse("Pending GAD plans retrieved successfully", plans),
			);
		} catch (error) {
			console.error("Error retrieving pending GAD plans:", error);
			res
				.status(500)
				.json(errorResponse("Failed to retrieve pending GAD plans"));
		}
	},

	// Get approved GAD plans
	getApproved: async (_req: Request, res: Response) => {
		try {
			const plans = await gadPlanReviewService.getApprovedPlans();
			res.json(
				successResponse("Approved GAD plans retrieved successfully", plans),
			);
		} catch (error) {
			console.error("Error retrieving approved GAD plans:", error);
			res
				.status(500)
				.json(errorResponse("Failed to retrieve approved GAD plans"));
		}
	},

	// Get plans returned for improvement
	getReturned: async (_req: Request, res: Response) => {
		try {
			const plans = await gadPlanReviewService.getReturnedPlans();
			res.json(
				successResponse(
					"GAD plans returned for improvement retrieved successfully",
					plans,
				),
			);
		} catch (error) {
			console.error("Error retrieving returned GAD plans:", error);
			res
				.status(500)
				.json(
					errorResponse(
						"Failed to retrieve GAD plans returned for improvement",
					),
				);
		}
	},

	// Get all GAD plans
	getAll: async (_req: Request, res: Response) => {
		try {
			const plans = await gadPlanReviewService.getAllPlans();
			res.json(successResponse("All GAD plans retrieved successfully", plans));
		} catch (error) {
			console.error("Error retrieving all GAD plans:", error);
			res.status(500).json(errorResponse("Failed to retrieve all GAD plans"));
		}
	},

	// Approve a GAD plan
	approve: async (req: Request, res: Response) => {
		try {
			const id = Number.parseInt(req.params.id, 10);
			const approvedBy = req.body.approvedBy;

			if (!approvedBy) {
				return res
					.status(400)
					.json(errorResponse("approvedBy is required in request body"));
			}

			const plan = await gadPlanReviewService.approvePlan(id, approvedBy);
			res.json(successResponse("GAD plan approved successfully", plan));
		} catch (error) {
			console.error("Error approving GAD plan:", error);
			res.status(500).json(errorResponse("Failed to approve GAD plan"));
		}
	},

	// Return plan for improvement
	returnForImprovement: async (req: Request, res: Response) => {
		try {
			const id = Number.parseInt(req.params.id, 10);
			const { feedback } = req.body;

			if (!feedback || typeof feedback !== "string") {
				return res
					.status(400)
					.json(errorResponse("feedback is required and must be a string"));
			}

			const plan = await gadPlanReviewService.returnForImprovement(
				id,
				feedback,
			);
			res.json(successResponse("GAD plan returned for improvement", plan));
		} catch (error) {
			console.error("Error returning GAD plan for improvement:", error);
			res
				.status(500)
				.json(errorResponse("Failed to return GAD plan for improvement"));
		}
	},

	// Update GAD plan status
	updateStatus: async (req: Request, res: Response) => {
		try {
			const id = Number.parseInt(req.params.id, 10);
			const parsed = await updateGadPlanStatusSchema.safeParseAsync(req.body);

			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid request data", parsed.error));
			}

			const plan = await gadPlanReviewService.updateStatus(id, parsed.data);
			res.json(successResponse("GAD plan status updated successfully", plan));
		} catch (error) {
			console.error("Error updating GAD plan status:", error);
			res.status(500).json(errorResponse("Failed to update GAD plan status"));
		}
	},
};
