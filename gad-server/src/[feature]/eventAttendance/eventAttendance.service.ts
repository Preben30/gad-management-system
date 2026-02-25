import prisma from "../../config/prisma.js";
import type {
	AttendanceStatistics,
	AttendanceWithRelations,
	FilterAttendanceInput,
	GuestRegisterInput,
	MarkAttendanceInput,
	RegisterForEventInput,
	UpdateAttendanceInput,
} from "./eventAttendance.schema.js";

class EventAttendanceService {
	/**
	 * Register for an event (before it happens)
	 */
	async register(data: RegisterForEventInput, userId: number) {
		// Check if event exists
		const event = await prisma.event.findUnique({
			where: { id: data.eventId },
		});

		if (!event) {
			throw new Error("Event not found");
		}

		// Check if already registered
		const existing = await prisma.eventAttendance.findUnique({
			where: {
				eventId_userId: {
					eventId: data.eventId,
					userId,
				},
			},
		});

		if (existing) {
			throw new Error("Already registered for this event");
		}

		// Check max attendees limit
		if (event.maxAttendees) {
			const currentCount = await prisma.eventAttendance.count({
				where: { eventId: data.eventId },
			});

			if (currentCount >= event.maxAttendees) {
				throw new Error("Event is at maximum capacity");
			}
		}

		const attendance = await prisma.eventAttendance.create({
			data: {
				eventId: data.eventId,
				userId,
				status: "Registered",
				role: data.role,
				remarks: data.remarks,
			},
			include: this.getIncludeRelations(),
		});

		return this.transformAttendance(attendance);
	}

	/**
	 * Mark attendance (user clicks "Attend" - creates PS record)
	 */
	async markAttendance(data: MarkAttendanceInput, userId: number) {
		// Get event details
		const event = await prisma.event.findUnique({
			where: { id: data.eventId },
		});

		if (!event) {
			throw new Error("Event not found");
		}

		// Get or create attendance record
		let attendance = await prisma.eventAttendance.findUnique({
			where: {
				eventId_userId: {
					eventId: data.eventId,
					userId,
				},
			},
		});

		const hoursAttended = data.hoursAttended || event.durationHours;
		const hourlyRate = data.hourlyRate || 0; // User must provide hourly rate

		// Check max attendees if creating new attendance
		if (!attendance && event.maxAttendees) {
			const currentCount = await prisma.eventAttendance.count({
				where: { eventId: data.eventId },
			});

			if (currentCount >= event.maxAttendees) {
				throw new Error("Event is at maximum capacity");
			}
		}

		// Calculate total compensation
		const totalCompensation = hoursAttended * hourlyRate;

		if (attendance) {
			// Update existing registration to attended
			attendance = await prisma.eventAttendance.update({
				where: { id: attendance.id },
				data: {
					status: "Attended",
					hoursAttended,
					hourlyRate,
					role: data.role || attendance.role,
					remarks: data.remarks || attendance.remarks,
					markedAt: new Date(),
					markedBy: userId,
				},
				include: this.getIncludeRelations(),
			});
		} else {
			// Create new attendance directly as attended
			attendance = await prisma.eventAttendance.create({
				data: {
					eventId: data.eventId,
					userId,
					status: "Attended",
					hoursAttended,
					hourlyRate,
					role: data.role,
					remarks: data.remarks,
					markedAt: new Date(),
					markedBy: userId,
				},
				include: this.getIncludeRelations(),
			});
		}

		// Create PS Attribution record
		await this.createPSAttribution(attendance, event, totalCompensation);

		return this.transformAttendance(attendance);
	}

	/**
	 * Create PS Attribution record from attendance
	 */
	private async createPSAttribution(
		// biome-ignore lint/suspicious/noExplicitAny: Prisma attendance object structure
		attendance: any,
		// biome-ignore lint/suspicious/noExplicitAny: Prisma event object structure
		event: any,
		totalCompensation: number,
	) {
		// Skip PS Attribution for guest attendees
		if (attendance.isGuest) {
			return;
		}

		// Check if PS record already exists
		const existingPS = await prisma.psAttribution.findUnique({
			where: {
				eventAttendanceId: attendance.id,
			},
		});

		if (existingPS) {
			// Update existing PS record
			await prisma.psAttribution.update({
				where: { id: existingPS.id },
				data: {
					hoursWorked: attendance.hoursAttended,
					hourlyRate: attendance.hourlyRate,
					totalCompensation,
					periodStart: event.startDateTime,
					periodEnd: event.endDateTime,
					role: attendance.role || "Participant",
					monthlyCost: totalCompensation, // For event-based, this is same as total compensation
					allocationRate: 100, // 100% for event-based attendance
					status: "Completed",
				},
			});
		} else {
			// Create new PS record
			await prisma.psAttribution.create({
				data: {
					personnelId: attendance.userId,
					eventAttendanceId: attendance.id,
					isEventBased: true,
					periodStart: event.startDateTime,
					periodEnd: event.endDateTime,
					role: attendance.role || "Participant",
					hoursWorked: attendance.hoursAttended,
					hourlyRate: attendance.hourlyRate,
					totalCompensation,
					monthlyCost: totalCompensation,
					allocationRate: 100,
					status: "Completed",
				},
			});
		}
	}

	/**
	 * Get all attendances with optional filters
	 */
	async getAll(filters?: FilterAttendanceInput) {
		// biome-ignore lint/suspicious/noExplicitAny: Prisma where clause requires dynamic typing
		const where: any = {};

		if (filters) {
			if (filters.eventId) {
				where.eventId = filters.eventId;
			}

			if (filters.userId) {
				where.userId = filters.userId;
			}

			if (filters.status) {
				where.status = filters.status;
			}
		}

		const attendances = await prisma.eventAttendance.findMany({
			where,
			include: this.getIncludeRelations(),
			orderBy: {
				createdAt: "desc",
			},
		});

		return attendances.map((att) => this.transformAttendance(att));
	}

	/**
	 * Get attendance by ID
	 */
	async getById(id: number) {
		const attendance = await prisma.eventAttendance.findUnique({
			where: { id },
			include: this.getIncludeRelations(),
		});

		if (!attendance) {
			return null;
		}

		return this.transformAttendance(attendance);
	}

	/**
	 * Get user's attendances
	 */
	async getByUserId(userId: number) {
		const attendances = await prisma.eventAttendance.findMany({
			where: { userId },
			include: this.getIncludeRelations(),
			orderBy: {
				createdAt: "desc",
			},
		});

		return attendances.map((att) => this.transformAttendance(att));
	}

	/**
	 * Get event's attendances
	 */
	async getByEventId(eventId: number) {
		const attendances = await prisma.eventAttendance.findMany({
			where: { eventId },
			include: this.getIncludeRelations(),
			orderBy: {
				createdAt: "desc",
			},
		});

		return attendances.map((att) => this.transformAttendance(att));
	}

	/**
	 * Update attendance (by admin or self)
	 */
	async update(id: number, data: UpdateAttendanceInput, updatedBy: number) {
		// biome-ignore lint/suspicious/noExplicitAny: Prisma update data requires dynamic typing
		const updateData: any = {
			markedAt: new Date(),
			markedBy: updatedBy,
		};

		if (data.status !== undefined) {
			updateData.status = data.status;
		}
		if (data.hoursAttended !== undefined) {
			updateData.hoursAttended = data.hoursAttended;
		}
		if (data.hourlyRate !== undefined) {
			updateData.hourlyRate = data.hourlyRate;
		}
		if (data.role !== undefined) {
			updateData.role = data.role;
		}
		if (data.remarks !== undefined) {
			updateData.remarks = data.remarks;
		}

		const attendance = await prisma.eventAttendance.update({
			where: { id },
			data: updateData,
			include: this.getIncludeRelations(),
		});

		// If status changed to Attended and we have hours/rate, create/update PS record
		if (
			data.status === "Attended" &&
			attendance.hoursAttended &&
			attendance.hourlyRate
		) {
			const event = await prisma.event.findUnique({
				where: { id: attendance.eventId },
			});

			if (event) {
				const totalCompensation =
					attendance.hoursAttended * attendance.hourlyRate;
				await this.createPSAttribution(attendance, event, totalCompensation);
			}
		}

		return this.transformAttendance(attendance);
	}

	/**
	 * Delete attendance
	 */
	async delete(id: number) {
		await prisma.eventAttendance.delete({
			where: { id },
		});
	}

	/**
	 * Get attendance statistics
	 */
	async getStatistics(): Promise<AttendanceStatistics> {
		const [
			totalAttendances,
			registeredCount,
			attendedCount,
			absentCount,
			cancelledCount,
			compensationData,
		] = await Promise.all([
			prisma.eventAttendance.count(),
			prisma.eventAttendance.count({ where: { status: "Registered" } }),
			prisma.eventAttendance.count({ where: { status: "Attended" } }),
			prisma.eventAttendance.count({ where: { status: "Absent" } }),
			prisma.eventAttendance.count({ where: { status: "Cancelled" } }),
			prisma.psAttribution.aggregate({
				where: { isEventBased: true },
				_sum: {
					totalCompensation: true,
				},
				_avg: {
					hoursWorked: true,
				},
			}),
		]);

		return {
			totalAttendances,
			registeredCount,
			attendedCount,
			absentCount,
			cancelledCount,
			totalCompensationPaid: compensationData._sum.totalCompensation || 0,
			averageHoursAttended: compensationData._avg.hoursWorked || 0,
		};
	}

	/**
	 * Check if attendance exists
	 */
	async exists(id: number): Promise<boolean> {
		const count = await prisma.eventAttendance.count({
			where: { id },
		});
		return count > 0;
	}

	/**
	 * Check if event exists
	 */
	async eventExists(eventId: number): Promise<boolean> {
		const count = await prisma.event.count({
			where: { id: eventId },
		});
		return count > 0;
	}

	/**
	 * Include relations for queries
	 */
	private getIncludeRelations() {
		return {
			event: {
				select: {
					id: true,
					title: true,
					startDateTime: true,
					endDateTime: true,
					durationHours: true,
					location: true,
					status: true,
				},
			},
			user: {
				select: {
					id: true,
					firstName: true,
					middleName: true,
					lastName: true,
					email: true,
					role: {
						select: {
							name: true,
						},
					},
				},
			},
			psAttribution: {
				select: {
					id: true,
					totalCompensation: true,
				},
			},
		};
	}

	/**
	 * Transform attendance to flatten relations
	 */
	// biome-ignore lint/suspicious/noExplicitAny: Prisma result object has dynamic nested structure
	private transformAttendance(attendance: any): AttendanceWithRelations {
		const { event, user, psAttribution, eventId, userId, ...rest } = attendance;

		return {
			...rest,
			eventId,
			userId,
			event: {
				id: event.id,
				title: event.title,
				startDateTime: event.startDateTime,
				endDateTime: event.endDateTime,
				durationHours: event.durationHours,
				location: event.location,
				status: event.status,
			},
			user: {
				id: user.id,
				firstName: user.firstName,
				middleName: user.middleName,
				lastName: user.lastName,
				email: user.email,
				roleName: user.role?.name ?? null,
			},
			psAttributionCreated: !!psAttribution,
			totalCompensation: psAttribution?.totalCompensation ?? null,
		};
	}

	/**
	 * Get event by registration link (public access)
	 */
	async getEventByRegistrationLink(registrationLink: string) {
		const event = await prisma.event.findUnique({
			where: { registrationLink },
			select: {
				id: true,
				title: true,
				description: true,
				location: true,
				startDateTime: true,
				endDateTime: true,
				durationHours: true,
				maxAttendees: true,
				status: true,
				allowGuestRegistration: true,
				_count: {
					select: { attendances: true },
				},
			},
		});

		if (!event || !event.allowGuestRegistration) {
			return null;
		}

		return {
			...event,
			currentAttendees: event._count.attendances,
			availableSlots: event.maxAttendees
				? event.maxAttendees - event._count.attendances
				: null,
		};
	}

	/**
	 * Register guest for event (public access)
	 */
	async registerGuest(registrationLink: string, data: GuestRegisterInput) {
		// 1. Find event by registration link
		const event = await prisma.event.findUnique({
			where: { registrationLink },
			include: {
				_count: {
					select: { attendances: true },
				},
			},
		});

		if (!event) {
			throw new Error("Event not found or registration is closed");
		}

		if (!event.allowGuestRegistration) {
			throw new Error("Guest registration is not allowed for this event");
		}

		if (event.status !== "Scheduled") {
			throw new Error("Event registration is closed or event has ended");
		}

		// Check if event is full
		if (event.maxAttendees && event._count.attendances >= event.maxAttendees) {
			throw new Error("Event has reached maximum capacity");
		}

		// Check if guest already registered (by email)
		const existingRegistration = await prisma.eventAttendance.findFirst({
			where: {
				eventId: event.id,
				guestEmail: data.guestEmail,
				isGuest: true,
			},
		});

		if (existingRegistration) {
			throw new Error("You have already registered for this event");
		}

		// Create guest attendance record
		const attendance = await prisma.eventAttendance.create({
			data: {
				eventId: event.id,
				isGuest: true,
				guestName: data.guestName,
				guestEmail: data.guestEmail,
				guestPhone: data.guestPhone,
				guestOrganization: data.guestOrganization,
				role: data.role,
				remarks: data.remarks,
				status: "Registered",
			},
			include: {
				event: {
					select: {
						title: true,
						startDateTime: true,
						location: true,
					},
				},
			},
		});

		return attendance;
	}
}

export const eventAttendanceService = new EventAttendanceService();
