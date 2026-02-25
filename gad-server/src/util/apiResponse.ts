import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

export interface ValidationError {
	field: string;
	message: string;
}

export interface ApiResponse<T = unknown> {
	success: boolean;
	message: string;
	data?: T;
	error?: ValidationError[];
}

export function successResponse<T>(message: string, data?: T): ApiResponse<T> {
	return {
		success: true,
		message,
		data,
	};
}

export function errorResponse(message: string, error?: unknown): ApiResponse {
	// 🧩 Handle Zod validation errors
	if (error instanceof ZodError) {
		const formattedErrors: ValidationError[] = error.issues.map((e) => ({
			field: e.path.join(".") || "(root)",
			message: e.message,
		}));
		return {
			success: false,
			message,
			error: formattedErrors,
		};
	}

	// 🧱 Handle Prisma known request errors
	if (error instanceof Prisma.PrismaClientKnownRequestError) {
		if (error.code === "P2002") {
			const field = Array.isArray(error.meta?.target)
				? error.meta?.target[0]
				: (error.meta?.target as string) || "unknown";
			return {
				success: false,
				message,
				error: [{ field, message: "Duplicate value" }],
			};
		}

		if (error.code === "P2025") {
			return {
				success: false,
				message,
				error: [{ field: "(record)", message: "Record not found" }],
			};
		}

		if (error.code === "P2003") {
			return {
				success: false,
				message,
				error: [
					{ field: "(relation)", message: "Foreign key constraint failed" },
				],
			};
		}

		return {
			success: false,
			message,
			error: [
				{ field: "(database)", message: `Database error (${error.code})` },
			],
		};
	}

	// ⚙️ Prisma initialization or validation errors
	if (error instanceof Prisma.PrismaClientInitializationError) {
		return {
			success: false,
			message,
			error: [
				{ field: "(database)", message: "Failed to connect to database" },
			],
		};
	}

	if (error instanceof Prisma.PrismaClientValidationError) {
		return {
			success: false,
			message,
			error: [
				{ field: "(query)", message: "Invalid data passed to Prisma query" },
			],
		};
	}

	// 🧨 Generic fallback
	const messageText =
		error instanceof Error
			? error.message
			: typeof error === "string"
				? error
				: "Unexpected error occurred";

	return {
		success: false,
		message,
		error: [{ field: "(unknown)", message: messageText }],
	};
}
