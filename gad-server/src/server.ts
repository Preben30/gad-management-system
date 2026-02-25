import "dotenv/config";
import { createServer } from "node:http";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import agencyRoutes from "../src/[feature]/agency/agency.route.js";
import analyticsRoutes from "../src/[feature]/analytics/analytics.route.js";
import assessmentRoutes from "../src/[feature]/assessment/assessment.route.js";
import authRoutes from "../src/[feature]/auth/auth.route.js";
import budgetRoutes from "../src/[feature]/budget/budget.route.js";
import budgetSourceRoutes from "../src/[feature]/budgetSource/budgetSource.route.js";
import chatRoutes from "../src/[feature]/chat/chat.route.js";
import dashboardRoutes from "../src/[feature]/dashboard/dashboard.route.js";
import documentRoutes from "../src/[feature]/document/document.route.js";
import eventRoutes from "../src/[feature]/event/event.route.js";
import eventAttendanceRoutes from "../src/[feature]/eventAttendance/eventAttendance.route.js";
import gadActivityRoutes from "../src/[feature]/gadActivity/gadActivity.route.js";
import gadBudgetPlanRoutes from "../src/[feature]/gadBudgetPlan/gadBudgetPlan.route.js";
import gadPlanRoutes from "../src/[feature]/gadPlan/gadPlan.route.js";
import gadPlanReviewRoutes from "../src/[feature]/gadPlanReview/gadPlanReview.route.js";
import officeUnitRoutes from "../src/[feature]/officeUnit/officeUnit.route.js";
import psAttributionRoutes from "../src/[feature]/psAttribution/psAttribution.route.js";
import reportHistoryRoutes from "../src/[feature]/reportHistory/reportHistory.route.js";
import reportsRoutes from "../src/[feature]/reports/reports.route.js";
import roleRoutes from "../src/[feature]/role/role.route.js";
import surveyRoutes from "../src/[feature]/survey/survey.route.js";
import userRoutes from "../src/[feature]/user/user.route.js";
import { initializeSocket } from "./config/socket.js";

const app = express();
const httpServer = createServer(app);

app.use(
	cors({
		origin: [process.env.FRONTEND_URL || "http://localhost:5173"],
		methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
		credentials: true,
	}),
);

app.use(cookieParser());
app.use(express.json());

app.get("/", (_req, res) => {
	res.send("Hello from Bun + Express + Prisma + TypeScript!");
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/agencies", agencyRoutes);
app.use("/api/office-units", officeUnitRoutes);
app.use("/api/budget", budgetRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/gad-plans", gadPlanRoutes);
app.use("/api/gad-plan-review", gadPlanReviewRoutes);
app.use("/api/gad-budget-plans", gadBudgetPlanRoutes);
app.use("/api/budget-sources", budgetSourceRoutes);
app.use("/api/gad-activities", gadActivityRoutes);
app.use("/api/documents", documentRoutes);
app.use("/api/assessments", assessmentRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/event-attendance", eventAttendanceRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/report-history", reportHistoryRoutes);
app.use("/api/ps-attributions", psAttributionRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/surveys", surveyRoutes);
app.use("/api/analytics", analyticsRoutes);

const PORT = process.env.PORT || 3000;

// Initialize Socket.IO
initializeSocket(httpServer);
console.log("✅ Socket.IO initialized");

httpServer.listen(PORT, () => {
	console.log(`🚀 Server running on http://localhost:${PORT}`);
	console.log(`🔌 Socket.IO ready for connections`);
});
