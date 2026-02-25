import { z } from "zod";

// Mark Attendance Schema - for users to self-mark attendance
export const markAttendanceSchema = z.object({
	eventId: z
		.number({
			message: "Event ID is required and must be a number",
		})
		.int("Event ID must be an integer")
		.positive("Event ID must be positive"),
	hoursAttended: z
		.number({
			message: "Hours attended must be a number",
		})
		.positive("Hours attended must be greater than 0")
		.optional(), // Optional, defaults to event duration
	hourlyRate: z
		.number({
			message: "Hourly rate must be a number",
		})
		.nonnegative("Hourly rate must be a positive number")
		.optional(), // Optional, user can set their rate
	role: z.string().max(100, "Role must be 100 characters or less").optional(),
	remarks: z.string().optional(),
});

export type MarkAttendanceInput = z.infer<typeof markAttendanceSchema>;

// Register for Event Schema - for users to register before event
export const registerForEventSchema = z.object({
	eventId: z
		.number({
			message: "Event ID is required and must be a number",
		})
		.int("Event ID must be an integer")
		.positive("Event ID must be positive"),
	role: z.string().max(100, "Role must be 100 characters or less").optional(),
	remarks: z.string().optional(),
});

export type RegisterForEventInput = z.infer<typeof registerForEventSchema>;

// Update Attendance Schema - for admins or self-update
export const updateAttendanceSchema = z.object({
	status: z
		.enum(["Registered", "Attended", "Absent", "Cancelled"], {
			message: "Status must be one of: Registered, Attended, Absent, Cancelled",
		})
		.optional(),
	hoursAttended: z
		.number({
			message: "Hours attended must be a number",
		})
		.positive("Hours attended must be greater than 0")
		.optional(),
	hourlyRate: z
		.number({
			message: "Hourly rate must be a number",
		})
		.nonnegative("Hourly rate must be a positive number")
		.optional(),
	role: z.string().max(100, "Role must be 100 characters or less").optional(),
	remarks: z.string().optional(),
});

export type UpdateAttendanceInput = z.infer<typeof updateAttendanceSchema>;

// Filter Attendance Schema
export const filterAttendanceSchema = z.object({
	eventId: z.coerce.number().int().positive().optional(),
	userId: z.coerce.number().int().positive().optional(),
	status: z.enum(["Registered", "Attended", "Absent", "Cancelled"]).optional(),
});

export type FilterAttendanceInput = z.infer<typeof filterAttendanceSchema>;

// Attendance with relations type
export type AttendanceWithRelations = {
	id: number;
	eventId: number;
	userId: number;
	status: "Registered" | "Attended" | "Absent" | "Cancelled";
	hoursAttended: number | null;
	hourlyRate: number | null;
	role: string | null;
	remarks: string | null;
	markedAt: Date | null;
	markedBy: number | null;
	createdAt: Date;
	updatedAt: Date;
	event: {
		id: number;
		title: string;
		startDateTime: Date;
		endDateTime: Date;
		durationHours: number;
		location: string | null;
		status: string;
	};
	user: {
		id: number;
		firstName: string;
		middleName: string | null;
		lastName: string;
		email: string;
		roleName: string | null;
	};
	psAttributionCreated: boolean;
	totalCompensation: number | null;
};

// Attendance statistics type
export type AttendanceStatistics = {
	totalAttendances: number;
	registeredCount: number;
	attendedCount: number;
	absentCount: number;
	cancelledCount: number;
	totalCompensationPaid: number;
	averageHoursAttended: number;
};

// Guest Registration Schema - for non-registered users
export const guestRegisterSchema = z.object({
	guestName: z
		.string({
			message: "Guest name is required",
		})
		.min(1, "Guest name cannot be empty")
		.max(255, "Name must be 255 characters or less"),
	guestEmail: z
		.string({
			message: "Guest email is required",
		})
		.email("Valid email is required"),
	guestPhone: z
		.string()
		.max(50, "Phone must be 50 characters or less")
		.optional(),
	guestOrganization: z
		.string()
		.max(255, "Organization must be 255 characters or less")
		.optional(),
	role: z.string().max(100, "Role must be 100 characters or less").optional(),
	remarks: z.string().optional(),
});

export type GuestRegisterInput = z.infer<typeof guestRegisterSchema>;
