import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../../util/apiResponse.js";
import { AuthSchema } from "./auth.schema.js";
import { authService } from "./auth.service.js";

export const authController = {
	login: async (req: Request, res: Response) => {
		try {
			const parsed = await AuthSchema.safeParseAsync(req.body);
			if (!parsed.success) {
				return res
					.status(400)
					.json(errorResponse("Invalid input data", parsed.error));
			}
			const auth = await authService.login(parsed.data);

			res.cookie("accessToken", auth.accessToken, {
				httpOnly: true,
				sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
				secure: process.env.NODE_ENV === "production",
			});

			res.cookie("refreshToken", auth.refreshToken, {
				httpOnly: true,
				sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
				secure: process.env.NODE_ENV === "production",
			});

			res.status(200).json(successResponse("Login successfully"));
			//res.status(200).json(successResponse("Login successfully", auth));
		} catch (error) {
			res.status(400).json(errorResponse("Invalid input data", error));
		}
	},

	refreshToken: async (req: Request, res: Response) => {
		try {
			const { refreshToken } = req.body;

			if (!refreshToken) {
				return res.status(400).json(errorResponse("Refresh token is required"));
			}

			const auth = await authService.refreshToken(refreshToken);
			res
				.status(200)
				.json(successResponse("Token refreshed successfully", auth));
		} catch (error) {
			res
				.status(401)
				.json(errorResponse("Invalid or expired refresh token", error));
		}
	},

	authInfo: async (req: Request, res: Response) => {
		try {
			const auth = req.auth;

			res
				.status(200)
				.json(successResponse("Auth info retrieved successfully", auth));
		} catch (error) {
			res
				.status(401)
				.json(errorResponse("Invalid or expired access token", error));
		}
	},

	logout: async (_req: Request, res: Response) => {
		try {
			// Clear the access and refresh token cookies
			res.clearCookie("accessToken", {
				httpOnly: true,
				sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
				secure: process.env.NODE_ENV === "production",
			});
			res.clearCookie("refreshToken", {
				httpOnly: true,
				sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
				secure: process.env.NODE_ENV === "production",
			});

			res.status(200).json(successResponse("Logged out successfully"));
		} catch (error) {
			res.status(500).json(errorResponse("Logout failed", error));
		}
	},
};
