import type { NextFunction, Request, Response } from "express";
import { errorResponse } from "../util/apiResponse.js";
import { type TokenPayload, verifyToken } from "../util/auth.util.js";

declare global {
	namespace Express {
		interface Request {
			auth: TokenPayload;
		}
	}
}

export const authenticate = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		// 1️⃣ Retrieve token from cookie, header, or body
		const token =
			req.cookies?.accessToken ||
			req.headers.authorization?.split(" ")[1] ||
			req.body?.accessToken;

		if (!token) {
			return res
				.status(401)
				.json(
					errorResponse("Access token is required", "Access token is required"),
				);
		}

		// 2️⃣ Verify the token
		const decoded = verifyToken(token) as TokenPayload;

		// 3️⃣ Attach decoded payload to req.auth
		req.auth = decoded;

		// ✅ Proceed to next middleware/controller
		next();
	} catch (error) {
		return res
			.status(401)
			.json(errorResponse("Invalid or expired access token", error));
	}
};
