import { z } from "zod";

// Create PS Attribution Schema
export const createPSAttributionSchema = z
	.object({
		personnelId: z
			.number({
				message: "Personnel ID is required and must be a number",
			})
			.int("Personnel ID must be an integer")
			.positive("Personnel ID must be positive"),
		gadActivityId: z
			.number({
				message: "GAD Activity ID must be a number",
			})
			.int("GAD Activity ID must be an integer")
			.positive("GAD Activity ID must be positive")
			.optional(), // Optional for event-based PS
		eventAttendanceId: z
			.number({
				message: "Event Attendance ID must be a number",
			})
			.int("Event Attendance ID must be an integer")
			.positive("Event Attendance ID must be positive")
			.optional(), // For event-based PS
		periodStart: z
			.string({
				message: "Period start date is required",
			})
			.datetime("Period start must be a valid ISO 8601 datetime"),
		periodEnd: z
			.string({
				message: "Period end date is required",
			})
			.datetime("Period end must be a valid ISO 8601 datetime"),
		role: z
			.string({
				message: "Role is required",
			})
			.min(1, "Role cannot be empty")
			.max(100, "Role must be 100 characters or less"),
		allocationRate: z
			.number({
				message: "Allocation rate is required and must be a number",
			})
			.min(0, "Allocation rate must be at least 0%")
			.max(100, "Allocation rate cannot exceed 100%"),
		hoursWorked: z
			.number({
				message: "Hours worked must be a number",
			})
			.positive("Hours worked must be greater than 0")
			.optional(), // For event-based tracking
		hourlyRate: z
			.number({
				message: "Hourly rate must be a number",
			})
			.nonnegative("Hourly rate must be a positive number")
			.optional(), // For event-based tracking
		monthlyCost: z
			.number({
				message: "Monthly cost is required and must be a number",
			})
			.nonnegative("Monthly cost must be a positive number"),
		totalCompensation: z
			.number({
				message: "Total compensation must be a number",
			})
			.nonnegative("Total compensation must be a positive number")
			.optional(), // For event-based: hours * hourly rate
		remarks: z.string().optional(),
		status: z
			.enum(["Active", "Inactive", "Completed"], {
				message: "Status must be one of: Active, Inactive, Completed",
			})
			.optional(),
		isEventBased: z.boolean().optional(), // Distinguish event vs activity-based
	})
	.superRefine(async (data, ctx) => {
		const startDate = new Date(data.periodStart);
		const endDate = new Date(data.periodEnd);

		// Validate that period end is after period start
		if (endDate <= startDate) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "Period end must be after period start",
				path: ["periodEnd"],
			});
		}

		// Ensure either gadActivityId or eventAttendanceId is provided
		if (!data.gadActivityId && !data.eventAttendanceId) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message:
					"Either GAD Activity ID or Event Attendance ID must be provided",
				path: ["gadActivityId"],
			});
		}
	});

export type CreatePSAttributionInput = z.infer<
	typeof createPSAttributionSchema
>;

// Update PS Attribution Schema
export const updatePSAttributionSchema = z
	.object({
		personnelId: z
			.number({
				message: "Personnel ID must be a number",
			})
			.int("Personnel ID must be an integer")
			.positive("Personnel ID must be positive")
			.optional(),
		gadActivityId: z
			.number({
				message: "GAD Activity ID must be a number",
			})
			.int("GAD Activity ID must be an integer")
			.positive("GAD Activity ID must be positive")
			.optional(),
		periodStart: z
			.string()
			.datetime("Period start must be a valid ISO 8601 datetime")
			.optional(),
		periodEnd: z
			.string()
			.datetime("Period end must be a valid ISO 8601 datetime")
			.optional(),
		role: z
			.string()
			.min(1, "Role cannot be empty")
			.max(100, "Role must be 100 characters or less")
			.optional(),
		allocationRate: z
			.number({
				message: "Allocation rate must be a number",
			})
			.min(0, "Allocation rate must be at least 0%")
			.max(100, "Allocation rate cannot exceed 100%")
			.optional(),
		monthlyCost: z
			.number({
				message: "Monthly cost must be a number",
			})
			.nonnegative("Monthly cost must be a positive number")
			.optional(),
		remarks: z.string().optional(),
		status: z
			.enum(["Active", "Inactive", "Completed"], {
				message: "Status must be one of: Active, Inactive, Completed",
			})
			.optional(),
	})
	.superRefine(async (data, ctx) => {
		// If both dates are provided, validate them
		if (data.periodStart && data.periodEnd) {
			const startDate = new Date(data.periodStart);
			const endDate = new Date(data.periodEnd);

			if (endDate <= startDate) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "Period end must be after period start",
					path: ["periodEnd"],
				});
			}
		}
	});

export type UpdatePSAttributionInput = z.infer<
	typeof updatePSAttributionSchema
>;

// Filter PS Attribution Schema
export const filterPSAttributionSchema = z.object({
	personnelId: z.coerce.number().int().positive().optional(),
	gadActivityId: z.coerce.number().int().positive().optional(),
	status: z.enum(["Active", "Inactive", "Completed"]).optional(),
	periodStartFrom: z.string().datetime().optional(),
	periodStartTo: z.string().datetime().optional(),
	periodEndFrom: z.string().datetime().optional(),
	periodEndTo: z.string().datetime().optional(),
	minAllocationRate: z.coerce.number().min(0).max(100).optional(),
	maxAllocationRate: z.coerce.number().min(0).max(100).optional(),
	minMonthlyCost: z.coerce.number().nonnegative().optional(),
	maxMonthlyCost: z.coerce.number().nonnegative().optional(),
});

export type FilterPSAttributionInput = z.infer<
	typeof filterPSAttributionSchema
>;

// Update PS Attribution Status Only Schema
export const updatePSAttributionStatusSchema = z.object({
	status: z.enum(["Active", "Inactive", "Completed"], {
		message: "Status must be one of: Active, Inactive, Completed",
	}),
});

export type UpdatePSAttributionStatusInput = z.infer<
	typeof updatePSAttributionStatusSchema
>;

// PS Attribution with relations type
export type PSAttributionWithRelations = {
	id: number;
	personnelId: number;
	gadActivityId: number | null;
	eventAttendanceId: number | null;
	periodStart: Date;
	periodEnd: Date;
	role: string;
	allocationRate: number;
	hoursWorked: number | null;
	hourlyRate: number | null;
	monthlyCost: number;
	totalCompensation: number | null;
	remarks: string | null;
	status: "Active" | "Inactive" | "Completed";
	isEventBased: boolean;
	createdAt: Date;
	updatedAt: Date;
	personnel: {
		id: number;
		firstName: string;
		middleName: string | null;
		lastName: string;
		email: string;
		roleName: string | null;
	};
	gadActivity: {
		id: number;
		activity: string;
		gadPlanId: number;
		budget: number;
		gadPlanTitle: string;
	} | null;
	eventAttendance: {
		id: number;
		eventId: number;
		eventTitle: string;
		hoursAttended: number | null;
	} | null;
};

// PS Attribution statistics type
export type PSAttributionStatistics = {
	totalAttributions: number;
	activeAttributions: number;
	inactiveAttributions: number;
	completedAttributions: number;
	totalMonthlyCost: number;
	averageAllocationRate: number;
	personnelCount: number;
	activityCount: number;
};
