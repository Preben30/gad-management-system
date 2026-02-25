import { z } from "zod";

// Create Auth schema
export const AuthSchema = z.object({
	email: z.string().email("Invalid email address"),
	password: z.string().min(6, "Password must be at least 6 characters long"),
});

export type AuthInput = z.infer<typeof AuthSchema>;
