import { z } from "zod";

// Create Event Schema
export const createEventSchema = z
	.object({
		title: z
			.string({
				message: "Event title is required",
			})
			.min(1, "Title cannot be empty")
			.max(200, "Title must be 200 characters or less"),
		description: z.string().optional(),
		gadPlanId: z
			.number({
				message: "GAD Plan ID must be a number",
			})
			.int("GAD Plan ID must be an integer")
			.positive("GAD Plan ID must be positive")
			.optional(),
		gadActivityId: z
			.number({
				message: "GAD Activity ID must be a number",
			})
			.int("GAD Activity ID must be an integer")
			.positive("GAD Activity ID must be positive")
			.optional(),
		location: z
			.string()
			.max(255, "Location must be 255 characters or less")
			.optional(),
		startDateTime: z
			.string({
				message: "Start date and time is required",
			})
			.datetime("Start date time must be a valid ISO 8601 datetime"),
		endDateTime: z
			.string({
				message: "End date and time is required",
			})
			.datetime("End date time must be a valid ISO 8601 datetime"),
		maxAttendees: z
			.number()
			.int("Max attendees must be an integer")
			.positive("Max attendees must be positive")
			.optional(),
		status: z
			.enum(["Scheduled", "Ongoing", "Completed", "Cancelled"], {
				message:
					"Status must be one of: Scheduled, Ongoing, Completed, Cancelled",
			})
			.optional(),
		remarks: z.string().optional(),
		allowGuestRegistration: z.boolean().optional(),
		registrationLink: z
			.string()
			.max(255, "Registration link must be 255 characters or less")
			.optional(),
	})
	.superRefine(async (data, ctx) => {
		const startDate = new Date(data.startDateTime);
		const endDate = new Date(data.endDateTime);

		// Validate that end is after start
		if (endDate <= startDate) {
			ctx.addIssue({
				code: z.ZodIssueCode.custom,
				message: "End date time must be after start date time",
				path: ["endDateTime"],
			});
		}
	});

export type CreateEventInput = z.infer<typeof createEventSchema>;

// Update Event Schema
export const updateEventSchema = z
	.object({
		title: z
			.string()
			.min(1, "Title cannot be empty")
			.max(200, "Title must be 200 characters or less")
			.optional(),
		description: z.string().optional(),
		gadPlanId: z
			.number()
			.int("GAD Plan ID must be an integer")
			.positive("GAD Plan ID must be positive")
			.nullable()
			.optional(),
		gadActivityId: z
			.number()
			.int("GAD Activity ID must be an integer")
			.positive("GAD Activity ID must be positive")
			.nullable()
			.optional(),
		location: z
			.string()
			.max(255, "Location must be 255 characters or less")
			.nullable()
			.optional(),
		startDateTime: z
			.string()
			.datetime("Start date time must be a valid ISO 8601 datetime")
			.optional(),
		endDateTime: z
			.string()
			.datetime("End date time must be a valid ISO 8601 datetime")
			.optional(),
		maxAttendees: z
			.number()
			.int("Max attendees must be an integer")
			.positive("Max attendees must be positive")
			.nullable()
			.optional(),
		status: z
			.enum(["Scheduled", "Ongoing", "Completed", "Cancelled"], {
				message:
					"Status must be one of: Scheduled, Ongoing, Completed, Cancelled",
			})
			.optional(),
		remarks: z.string().nullable().optional(),
		allowGuestRegistration: z.boolean().optional(),
		registrationLink: z
			.string()
			.max(255, "Registration link must be 255 characters or less")
			.nullable()
			.optional(),
	})
	.superRefine(async (data, ctx) => {
		// If both dates are provided, validate them
		if (data.startDateTime && data.endDateTime) {
			const startDate = new Date(data.startDateTime);
			const endDate = new Date(data.endDateTime);

			if (endDate <= startDate) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					message: "End date time must be after start date time",
					path: ["endDateTime"],
				});
			}
		}
	});

export type UpdateEventInput = z.infer<typeof updateEventSchema>;

// Filter Event Schema
export const filterEventSchema = z.object({
	status: z.enum(["Scheduled", "Ongoing", "Completed", "Cancelled"]).optional(),
	gadPlanId: z.coerce.number().int().positive().optional(),
	gadActivityId: z.coerce.number().int().positive().optional(),
	startDateFrom: z.string().datetime().optional(),
	startDateTo: z.string().datetime().optional(),
	createdBy: z.coerce.number().int().positive().optional(),
});

export type FilterEventInput = z.infer<typeof filterEventSchema>;

// Update Event Status Schema
export const updateEventStatusSchema = z.object({
	status: z.enum(["Scheduled", "Ongoing", "Completed", "Cancelled"], {
		message: "Status must be one of: Scheduled, Ongoing, Completed, Cancelled",
	}),
});

export type UpdateEventStatusInput = z.infer<typeof updateEventStatusSchema>;

// Event with relations type
export type EventWithRelations = {
	id: number;
	title: string;
	description: string | null;
	gadPlanId: number | null;
	gadActivityId: number | null;
	location: string | null;
	startDateTime: Date;
	endDateTime: Date;
	durationHours: number;
	createdBy: number;
	maxAttendees: number | null;
	status: "Scheduled" | "Ongoing" | "Completed" | "Cancelled";
	remarks: string | null;
	allowGuestRegistration: boolean;
	registrationLink: string | null;
	createdAt: Date;
	updatedAt: Date;
	creator: {
		id: number;
		firstName: string;
		middleName: string | null;
		lastName: string;
		email: string;
		roleName: string | null;
	};
	attendanceCount: number;
	attendedCount: number;
};

// Event statistics type
export type EventStatistics = {
	totalEvents: number;
	scheduledEvents: number;
	ongoingEvents: number;
	completedEvents: number;
	cancelledEvents: number;
	totalAttendances: number;
	averageAttendanceRate: number;
};
