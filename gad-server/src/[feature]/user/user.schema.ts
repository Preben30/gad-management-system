import { z } from "zod";
import { userService } from "./user.service.js";

// User status enum
export const UserStatusEnum = z.enum([
	"Active",
	"Inactive",
	"Pending",
	"Suspended",
]);
export type UserStatus = z.infer<typeof UserStatusEnum>;

// Create user schema for registration
export const createUserSchema = z
	.object({
		email: z.string().email("Invalid email address"),
		password: z.string().min(6, "Password must be at least 6 characters long"),
		firstName: z.string().min(1, "First Name is required"),
		middleName: z.string().optional(),
		lastName: z.string().min(1, "Last Name is required"),
		suffix: z.string().optional(),
		roleId: z.number().nullable().optional(),
		status: UserStatusEnum.optional(),
		createdAt: z.date().optional(),
		updatedAt: z.date().optional(),
	})
	.superRefine(async (data, ctx) => {
		const exists = await userService.emailExists(data.email);
		if (exists) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Email already in use",
				path: ["email"],
			});
		}
	});

// Update user schema (used for updating user details)
export const updateUserSchema = z.object({
	email: z.string().email("Invalid email address").optional(),
	password: z.string().min(6).optional(),
	firstName: z.string().min(1).optional(),
	middleName: z.string().optional(),
	lastName: z.string().min(1).optional(),
	suffix: z.string().optional(),
	roleId: z.number().nullable().optional(),
	status: UserStatusEnum.optional(),
	updatedAt: z.date().optional(),
});

// Export types for use
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
