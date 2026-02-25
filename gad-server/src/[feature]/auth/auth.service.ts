import prisma from "../../config/prisma.js";
import {
	generateAccessToken,
	generateRefreshToken,
	type TokenPayload,
	verifyToken,
} from "../../util/auth.util.js";
import type { AuthInput } from "./auth.schema.js";

interface AuthResponse {
	accessToken: string;
	refreshToken?: string;
}

export const authService = {
	login: async (data: AuthInput): Promise<AuthResponse> => {
		const user = await prisma.user.findUnique({
			where: { email: data.email },
		});

		if (!user) {
			throw new Error("Invalid email or password");
		}

		if (data.password !== user.password) {
			throw new Error("Invalid email or password");
		}

		const role =
			user.roleId !== null
				? await prisma.role.findUnique({
						where: { id: user.roleId },
					})
				: null;

		const accessToken = generateAccessToken({
			user_id: user.id,
			full_name: `${user.firstName} ${user.lastName}`,
			role_name: role?.name,
		});
		const refreshToken = generateRefreshToken({
			user_id: user.id,
			full_name: `${user.firstName} ${user.lastName}`,
			role_name: role?.name,
		});

		return {
			accessToken: accessToken,
			refreshToken: refreshToken,
		};
	},

	refreshToken: async (refreshToken: string): Promise<AuthResponse> => {
		// Decode and verify the refresh token
		const token = verifyToken(refreshToken) as TokenPayload;

		// Generate new access token using the decoded token payload
		const accessToken = generateAccessToken(token);

		return {
			accessToken: accessToken,
		};
	},
};
