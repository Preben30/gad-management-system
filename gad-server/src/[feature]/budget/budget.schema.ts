import { z } from "zod";

export const budgetSchema = z.object({
	totalAmount: z
		.number()
		.positive({ message: "Total amount must be a positive number" }),
	description: z.string().optional(),
});

export type BudgetInput = z.infer<typeof budgetSchema>;
