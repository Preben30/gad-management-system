import type { Prisma } from "@prisma/client";
import prisma from "../../config/prisma.js";
import type {
	CreateEventInput,
	EventStatistics,
	EventWithRelations,
	FilterEventInput,
	UpdateEventInput,
} from "./event.schema.js";

type EventWithIncludes = Prisma.EventGetPayload<{
	include: {
		creator: {
			select: {
				id: true;
				firstName: true;
				middleName: true;
				lastName: true;
				email: true;
				role: {
					select: {
						name: true;
					};
				};
			};
		};
		attendances: {
			select: {
				id: true;
				status: true;
			};
		};
	};
}>;

class EventService {
	/**
	 * Create a new Event
	 */
	async create(data: CreateEventInput, createdBy: number) {
		const startDate = new Date(data.startDateTime);
		const endDate = new Date(data.endDateTime);

		// Calculate duration in hours
		const durationMs = endDate.getTime() - startDate.getTime();
		const durationHours = durationMs / (1000 * 60 * 60);

		const createData = {
			title: data.title,
			description: data.description,
			gadPlanId: data.gadPlanId,
			gadActivityId: data.gadActivityId,
			location: data.location,
			startDateTime: startDate,
			endDateTime: endDate,
			durationHours,
			createdBy,
			maxAttendees: data.maxAttendees,
			status: data.status || "Scheduled",
			remarks: data.remarks,
			allowGuestRegistration: data.allowGuestRegistration || false,
			registrationLink:
				data.allowGuestRegistration && !data.registrationLink
					? Math.random().toString(36).substring(2, 10)
					: data.registrationLink,
		};

		const event = await prisma.event.create({
			data: createData,
			include: {
				creator: {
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
				attendances: {
					select: {
						id: true,
						status: true,
					},
				},
			},
		});

		return this.transformEvent(event);
	}

	/**
	 * Get all Events with optional filters
	 */
	async getAll(filters?: FilterEventInput) {
		// biome-ignore lint/suspicious/noExplicitAny: Prisma where clause requires dynamic typing
		const where: any = {};

		if (filters) {
			if (filters.status) {
				where.status = filters.status;
			}

			if (filters.gadPlanId) {
				where.gadPlanId = filters.gadPlanId;
			}

			if (filters.gadActivityId) {
				where.gadActivityId = filters.gadActivityId;
			}

			if (filters.createdBy) {
				where.createdBy = filters.createdBy;
			}

			// Date filters
			if (filters.startDateFrom || filters.startDateTo) {
				where.startDateTime = {};
				if (filters.startDateFrom) {
					where.startDateTime.gte = new Date(filters.startDateFrom);
				}
				if (filters.startDateTo) {
					where.startDateTime.lte = new Date(filters.startDateTo);
				}
			}
		}

		const events = await prisma.event.findMany({
			where,
			include: {
				creator: {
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
				attendances: {
					select: {
						id: true,
						status: true,
					},
				},
			},
			orderBy: {
				startDateTime: "desc",
			},
		});

		return events.map((event) => this.transformEvent(event));
	}

	/**
	 * Get Event by ID
	 */
	async getById(id: number) {
		const event = await prisma.event.findUnique({
			where: { id },
			include: {
				creator: {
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
				attendances: {
					select: {
						id: true,
						status: true,
					},
				},
			},
		});

		if (!event) {
			return null;
		}

		return this.transformEvent(event);
	}

	/**
	 * Update Event
	 */
	async update(id: number, data: UpdateEventInput) {
		const updateData: Prisma.EventUpdateInput = {};

		if (data.title !== undefined) {
			updateData.title = data.title;
		}
		if (data.description !== undefined) {
			updateData.description = data.description;
		}
		if (data.gadPlanId !== undefined) {
			updateData.gadPlanId = data.gadPlanId;
		}
		if (data.gadActivityId !== undefined) {
			updateData.gadActivityId = data.gadActivityId;
		}
		if (data.location !== undefined) {
			updateData.location = data.location;
		}
		if (data.maxAttendees !== undefined) {
			updateData.maxAttendees = data.maxAttendees;
		}
		if (data.status !== undefined) {
			updateData.status = data.status;
		}
		if (data.remarks !== undefined) {
			updateData.remarks = data.remarks;
		}
		if (data.allowGuestRegistration !== undefined) {
			updateData.allowGuestRegistration = data.allowGuestRegistration;

			// Generate registration link if enabling guest registration
			if (data.allowGuestRegistration && data.registrationLink === undefined) {
				// Check if event already has a link
				const currentEvent = await prisma.event.findUnique({
					where: { id },
					select: { registrationLink: true },
				});

				if (!currentEvent?.registrationLink) {
					// Generate unique short code (8 characters)
					updateData.registrationLink = Math.random()
						.toString(36)
						.substring(2, 10);
				}
			}
		}
		if (data.registrationLink !== undefined) {
			updateData.registrationLink = data.registrationLink;
		}

		// Recalculate duration if dates change
		if (data.startDateTime !== undefined) {
			updateData.startDateTime = new Date(data.startDateTime);
		}
		if (data.endDateTime !== undefined) {
			updateData.endDateTime = new Date(data.endDateTime);
		}

		// If either date changed, recalculate duration
		if (data.startDateTime || data.endDateTime) {
			const currentEvent = await prisma.event.findUnique({
				where: { id },
				select: { startDateTime: true, endDateTime: true },
			});

			if (currentEvent) {
				const newStart = data.startDateTime
					? new Date(data.startDateTime)
					: currentEvent.startDateTime;
				const newEnd = data.endDateTime
					? new Date(data.endDateTime)
					: currentEvent.endDateTime;

				const durationMs = newEnd.getTime() - newStart.getTime();
				updateData.durationHours = durationMs / (1000 * 60 * 60);
			}
		}

		const event = await prisma.event.update({
			where: { id },
			data: updateData,
			include: {
				creator: {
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
				attendances: {
					select: {
						id: true,
						status: true,
					},
				},
			},
		});

		return this.transformEvent(event);
	}

	/**
	 * Delete Event
	 */
	async delete(id: number) {
		await prisma.event.delete({
			where: { id },
		});
	}

	/**
	 * Update Event status only
	 */
	async updateStatus(id: number, status: string) {
		const event = await prisma.event.update({
			where: { id },
			// biome-ignore lint/suspicious/noExplicitAny: Prisma enum type casting
			data: { status: status as any },
			include: {
				creator: {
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
				attendances: {
					select: {
						id: true,
						status: true,
					},
				},
			},
		});

		return this.transformEvent(event);
	}

	/**
	 * Get Event statistics
	 */
	async getStatistics(): Promise<EventStatistics> {
		const [
			totalEvents,
			scheduledEvents,
			ongoingEvents,
			completedEvents,
			cancelledEvents,
			attendanceStats,
		] = await Promise.all([
			// Total events
			prisma.event.count(),

			// Scheduled events
			prisma.event.count({
				where: { status: "Scheduled" },
			}),

			// Ongoing events
			prisma.event.count({
				where: { status: "Ongoing" },
			}),

			// Completed events
			prisma.event.count({
				where: { status: "Completed" },
			}),

			// Cancelled events
			prisma.event.count({
				where: { status: "Cancelled" },
			}),

			// Attendance statistics
			prisma.eventAttendance.aggregate({
				_count: {
					id: true,
				},
			}),
		]);

		// Calculate average attendance rate
		const eventsWithAttendance = await prisma.event.findMany({
			include: {
				_count: {
					select: {
						attendances: true,
					},
				},
				attendances: {
					where: {
						status: "Attended",
					},
				},
			},
		});

		let totalAttendanceRate = 0;
		let eventsWithData = 0;

		for (const event of eventsWithAttendance) {
			const totalAttendances = event._count.attendances;
			const attended = event.attendances.length;

			if (totalAttendances > 0) {
				totalAttendanceRate += (attended / totalAttendances) * 100;
				eventsWithData++;
			}
		}

		const averageAttendanceRate =
			eventsWithData > 0 ? totalAttendanceRate / eventsWithData : 0;

		return {
			totalEvents,
			scheduledEvents,
			ongoingEvents,
			completedEvents,
			cancelledEvents,
			totalAttendances: attendanceStats._count.id,
			averageAttendanceRate,
		};
	}

	/**
	 * Check if Event exists
	 */
	async exists(id: number): Promise<boolean> {
		const count = await prisma.event.count({
			where: { id },
		});
		return count > 0;
	}

	/**
	 * Check if GAD Plan exists
	 */
	async gadPlanExists(gadPlanId: number): Promise<boolean> {
		const count = await prisma.gadPlan.count({
			where: { id: gadPlanId },
		});
		return count > 0;
	}

	/**
	 * Check if GAD Activity exists
	 */
	async gadActivityExists(gadActivityId: number): Promise<boolean> {
		const count = await prisma.gadActivity.count({
			where: { id: gadActivityId },
		});
		return count > 0;
	}

	/**
	 * Transform Event to flatten relations and add counts
	 */
	private transformEvent(event: EventWithIncludes): EventWithRelations {
		const { creator, attendances, createdBy, ...rest } = event;

		const attendanceCount = attendances?.length || 0;
		const attendedCount =
			attendances?.filter((a) => a.status === "Attended").length || 0;

		return {
			...rest,
			createdBy,
			creator: {
				id: creator.id,
				firstName: creator.firstName,
				middleName: creator.middleName,
				lastName: creator.lastName,
				email: creator.email,
				roleName: creator.role?.name ?? null,
			},
			attendanceCount,
			attendedCount,
		};
	}
}

export const eventService = new EventService();
