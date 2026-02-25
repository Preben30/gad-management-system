import { z } from "zod";

// Schema for updating GAD plan status
export const updateGadPlanStatusSchema = z.object({
	status: z.enum(["Draft", "ForApproval", "Approved", "ReturnForImprovement"]),
	feedback: z.string().optional(),
});

export type UpdateGadPlanStatusInput = z.infer<
	typeof updateGadPlanStatusSchema
>;
