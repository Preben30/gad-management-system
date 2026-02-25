import prisma from "../../config/prisma.js";
import type {
	CreatePSAttributionInput,
	FilterPSAttributionInput,
	PSAttributionStatistics,
	PSAttributionWithRelations,
	UpdatePSAttributionInput,
} from "./psAttribution.schema.js";

class PSAttributionService {
	/**
	 * Create a new PS Attribution
	 */
	async create(data: CreatePSAttributionInput) {
		const createData = {
			personnelId: data.personnelId,
			gadActivityId: data.gadActivityId,
			eventAttendanceId: data.eventAttendanceId,
			periodStart: new Date(data.periodStart),
			periodEnd: new Date(data.periodEnd),
			role: data.role,
			allocationRate: data.allocationRate,
			hoursWorked: data.hoursWorked,
			hourlyRate: data.hourlyRate,
			monthlyCost: data.monthlyCost,
			totalCompensation: data.totalCompensation,
			remarks: data.remarks,
			status: data.status || "Active",
			isEventBased: data.isEventBased || false,
		};

		const psAttribution = await prisma.psAttribution.create({
			data: createData,
			include: this.getIncludeRelations(),
		});

		return this.transformPSAttribution(psAttribution);
	}

	/**
	 * Get all PS Attributions with optional filters
	 */
	async getAll(filters?: FilterPSAttributionInput) {
		// biome-ignore lint/suspicious/noExplicitAny: Prisma where clause requires dynamic typing
		const where: any = {};

		if (filters) {
			if (filters.personnelId) {
				where.personnelId = filters.personnelId;
			}

			if (filters.gadActivityId) {
				where.gadActivityId = filters.gadActivityId;
			}

			if (filters.status) {
				where.status = filters.status;
			}

			// Allocation rate filters
			if (
				filters.minAllocationRate !== undefined ||
				filters.maxAllocationRate !== undefined
			) {
				where.allocationRate = {};
				if (filters.minAllocationRate !== undefined) {
					where.allocationRate.gte = filters.minAllocationRate;
				}
				if (filters.maxAllocationRate !== undefined) {
					where.allocationRate.lte = filters.maxAllocationRate;
				}
			}

			// Monthly cost filters
			if (
				filters.minMonthlyCost !== undefined ||
				filters.maxMonthlyCost !== undefined
			) {
				where.monthlyCost = {};
				if (filters.minMonthlyCost !== undefined) {
					where.monthlyCost.gte = filters.minMonthlyCost;
				}
				if (filters.maxMonthlyCost !== undefined) {
					where.monthlyCost.lte = filters.maxMonthlyCost;
				}
			}
		}

		const psAttributions = await prisma.psAttribution.findMany({
			where,
			include: this.getIncludeRelations(),
			orderBy: {
				createdAt: "desc",
			},
		});

		return psAttributions.map((attr) => this.transformPSAttribution(attr));
	}

	/**
	 * Get PS Attribution by ID
	 */
	async getById(id: number) {
		const psAttribution = await prisma.psAttribution.findUnique({
			where: { id },
			include: this.getIncludeRelations(),
		});

		if (!psAttribution) {
			return null;
		}

		return this.transformPSAttribution(psAttribution);
	}

	/**
	 * Get PS Attributions by Personnel ID
	 */
	async getByPersonnelId(personnelId: number) {
		const psAttributions = await prisma.psAttribution.findMany({
			where: { personnelId },
			include: this.getIncludeRelations(),
			orderBy: {
				createdAt: "desc",
			},
		});

		return psAttributions.map((attr) => this.transformPSAttribution(attr));
	}

	/**
	 * Get PS Attributions by GAD Activity ID
	 */
	async getByActivityId(gadActivityId: number) {
		const psAttributions = await prisma.psAttribution.findMany({
			where: { gadActivityId },
			include: this.getIncludeRelations(),
			orderBy: {
				createdAt: "desc",
			},
		});

		return psAttributions.map((attr) => this.transformPSAttribution(attr));
	}

	/**
	 * Update PS Attribution
	 */
	async update(id: number, data: UpdatePSAttributionInput) {
		// biome-ignore lint/suspicious/noExplicitAny: Prisma update data requires dynamic typing
		const updateData: any = {};

		if (data.personnelId !== undefined) {
			updateData.personnelId = data.personnelId;
		}
		if (data.gadActivityId !== undefined) {
			updateData.gadActivityId = data.gadActivityId;
		}
		if (data.periodStart !== undefined) {
			updateData.periodStart = new Date(data.periodStart);
		}
		if (data.periodEnd !== undefined) {
			updateData.periodEnd = new Date(data.periodEnd);
		}
		if (data.role !== undefined) {
			updateData.role = data.role;
		}
		if (data.allocationRate !== undefined) {
			updateData.allocationRate = data.allocationRate;
		}
		if (data.monthlyCost !== undefined) {
			updateData.monthlyCost = data.monthlyCost;
		}
		if (data.remarks !== undefined) {
			updateData.remarks = data.remarks;
		}
		if (data.status !== undefined) {
			updateData.status = data.status;
		}

		const psAttribution = await prisma.psAttribution.update({
			where: { id },
			data: updateData,
			include: this.getIncludeRelations(),
		});

		return this.transformPSAttribution(psAttribution);
	}

	/**
	 * Delete PS Attribution
	 */
	async delete(id: number) {
		await prisma.psAttribution.delete({
			where: { id },
		});
	}

	/**
	 * Update PS Attribution status only
	 */
	async updateStatus(id: number, status: string) {
		const psAttribution = await prisma.psAttribution.update({
			where: { id },
			// biome-ignore lint/suspicious/noExplicitAny: Prisma enum type casting
			data: { status: status as any },
			include: this.getIncludeRelations(),
		});

		return this.transformPSAttribution(psAttribution);
	}

	/**
	 * Get PS Attribution statistics
	 */
	async getStatistics(): Promise<PSAttributionStatistics> {
		const [
			totalAttributions,
			activeAttributions,
			inactiveAttributions,
			completedAttributions,
			costData,
			personnelCount,
			activityCount,
		] = await Promise.all([
			// Total attributions
			prisma.psAttribution.count(),

			// Active attributions
			prisma.psAttribution.count({
				where: { status: "Active" },
			}),

			// Inactive attributions
			prisma.psAttribution.count({
				where: { status: "Inactive" },
			}),

			// Completed attributions
			prisma.psAttribution.count({
				where: { status: "Completed" },
			}),

			// Total and average cost/allocation
			prisma.psAttribution.aggregate({
				_sum: {
					monthlyCost: true,
				},
				_avg: {
					allocationRate: true,
				},
			}),

			// Unique personnel count
			prisma.psAttribution.findMany({
				select: { personnelId: true },
				distinct: ["personnelId"],
			}),

			// Unique activity count
			prisma.psAttribution.findMany({
				select: { gadActivityId: true },
				distinct: ["gadActivityId"],
			}),
		]);

		return {
			totalAttributions,
			activeAttributions,
			inactiveAttributions,
			completedAttributions,
			totalMonthlyCost: costData._sum.monthlyCost || 0,
			averageAllocationRate: costData._avg.allocationRate || 0,
			personnelCount: personnelCount.length,
			activityCount: activityCount.length,
		};
	}

	/**
	 * Check if PS Attribution exists
	 */
	async exists(id: number): Promise<boolean> {
		const count = await prisma.psAttribution.count({
			where: { id },
		});
		return count > 0;
	}

	/**
	 * Check if personnel exists
	 */
	async personnelExists(personnelId: number): Promise<boolean> {
		const count = await prisma.user.count({
			where: { id: personnelId },
		});
		return count > 0;
	}

	/**
	 * Check if GAD activity exists
	 */
	async activityExists(gadActivityId: number): Promise<boolean> {
		const count = await prisma.gadActivity.count({
			where: { id: gadActivityId },
		});
		return count > 0;
	}

	/**
	 * Transform PS Attribution to flatten relations
	 */
	// biome-ignore lint/suspicious/noExplicitAny: Prisma result object has dynamic nested structure
	private transformPSAttribution(attr: any): PSAttributionWithRelations {
		const {
			personnel,
			gadActivity,
			eventAttendance,
			personnelId,
			gadActivityId,
			eventAttendanceId,
			...rest
		} = attr;

		return {
			...rest,
			personnelId,
			gadActivityId,
			eventAttendanceId,
			personnel: {
				id: personnel.id,
				firstName: personnel.firstName,
				middleName: personnel.middleName,
				lastName: personnel.lastName,
				email: personnel.email,
				roleName: personnel.role?.name ?? null,
			},
			gadActivity: gadActivity
				? {
						id: gadActivity.id,
						activity: gadActivity.activity,
						gadPlanId: gadActivity.gadPlanId,
						budget: gadActivity.budget,
						gadPlanTitle: gadActivity.gadPlan?.title ?? "Untitled Plan",
					}
				: null,
			eventAttendance: eventAttendance
				? {
						id: eventAttendance.id,
						eventId: eventAttendance.eventId,
						eventTitle: eventAttendance.event?.title ?? "Untitled Event",
						hoursAttended: eventAttendance.hoursAttended,
					}
				: null,
		};
	}

	/**
	 * Get include relations for PS Attribution queries
	 */
	// biome-ignore lint/suspicious/noExplicitAny: Prisma include requires dynamic typing
	private getIncludeRelations(): any {
		return {
			personnel: {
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
			gadActivity: {
				select: {
					id: true,
					activity: true,
					gadPlanId: true,
					budget: true,
					gadPlan: {
						select: {
							title: true,
						},
					},
				},
			},
			eventAttendance: {
				select: {
					id: true,
					eventId: true,
					hoursAttended: true,
					event: {
						select: {
							title: true,
						},
					},
				},
			},
		};
	}
}

export const psAttributionService = new PSAttributionService();
