// src/utils/jwtUtils.ts

import jwt, { type JwtPayload } from "jsonwebtoken";

// Constants
console.log("JWT_SECRET in process.env:", process.env.JWT_SECRET);
const JWT_SECRET = process.env.JWT_SECRET as string;

if (!JWT_SECRET) {
	throw new Error("JWT_SECRET must be defined in environment variables.");
}

// Types
export interface TokenPayload {
	user_id: number;
	full_name?: string;
	role_name?: string;
}

// Generate Access Token (Short-lived)
export const generateAccessToken = (payload: TokenPayload): string => {
	return jwt.sign(payload, JWT_SECRET, {
		expiresIn: "1d",
	});
};

// Generate Refresh Token (Long-lived)
export const generateRefreshToken = (payload: TokenPayload): string => {
	return jwt.sign(payload, JWT_SECRET, {
		expiresIn: "7d",
	});
};

// Verify Token
export const verifyToken = (token: string): TokenPayload => {
	try {
		const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

		// Check for required fields
		if (typeof decoded === "object" && "user_id" in decoded) {
			return {
				user_id: Number(decoded.user_id),
				full_name: decoded.full_name as string,
				role_name: decoded.role_name as string,
			};
		}

		throw new Error("Invalid token payload structure");
	} catch (err) {
		console.error("Token verification error:", err);
		throw new Error("Invalid or expired token");
	}
};

// Verify Access Token (alias for compatibility)
export const verifyAccessToken = verifyToken;
