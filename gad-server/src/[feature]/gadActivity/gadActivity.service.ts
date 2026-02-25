import prisma from "../../config/prisma.js";
import { gadPlanService } from "../gadPlan/gadPlan.service.js";

import type {
	CreateGadActivityInput,
	UpdateGadActivityInput,
} from "./gadActivity.schema.js";

export const gadActivityService = {
	getAll: async () => {
		return prisma.gadActivity.findMany({
			include: {
				gadPlan: true,
				budgetSource: {
					select: {
						id: true,
						name: true,
					},
				},
				responsibleOfficeUnits: {
					include: {
						officeUnit: {
							select: {
								id: true,
								name: true,
								type: true,
							},
						},
					},
				},
				relevantAgencies: {
					include: {
						agency: {
							select: {
								id: true,
								name: true,
							},
						},
					},
				},
			},
			orderBy: {
				createdAt: "desc",
			},
		});
	},

	getAllByGadPlanId: async (gadPlanId: number) => {
		return prisma.gadActivity.findMany({
			where: { gadPlanId },
			include: {
				gadPlan: true,
				budgetSource: {
					select: {
						id: true,
						name: true,
					},
				},
				responsibleOfficeUnits: {
					include: {
						officeUnit: {
							select: {
								id: true,
								name: true,
								type: true,
							},
						},
					},
				},
				relevantAgencies: {
					include: {
						agency: {
							select: {
								id: true,
								name: true,
							},
						},
					},
				},
			},
			orderBy: {
				createdAt: "desc",
			},
		});
	},

	getById: async (id: number) => {
		return prisma.gadActivity.findUnique({
			where: { id },
			include: {
				gadPlan: true,
				budgetSource: {
					select: {
						id: true,
						name: true,
					},
				},
				responsibleOfficeUnits: {
					include: {
						officeUnit: {
							select: {
								id: true,
								name: true,
								type: true,
							},
						},
					},
				},
				relevantAgencies: {
					include: {
						agency: {
							select: {
								id: true,
								name: true,
							},
						},
					},
				},
			},
		});
	},

	create: async (data: CreateGadActivityInput) => {
		console.log("=== GADACTIVITY SERVICE CREATE ===");
		console.log("Input data:", JSON.stringify(data, null, 2));

		const {
			responsibleOfficeUnitIds,
			relevantAgencyIds,
			focusType,
			...activityData
		} = data;

		console.log(
			"Activity data (without IDs):",
			JSON.stringify(activityData, null, 2),
		);
		console.log("Responsible office unit IDs:", responsibleOfficeUnitIds);
		console.log("Relevant agency IDs:", relevantAgencyIds);
		console.log("Focus type (no conversion needed):", focusType);

		try {
			const activity = await prisma.gadActivity.create({
				data: {
					...activityData,
					// biome-ignore lint/suspicious/noExplicitAny: Prisma enum type casting
					focusType: focusType as any, // Type assertion - Prisma handles enum mapping
					responsibleOfficeUnits: {
						create: responsibleOfficeUnitIds?.map((officeUnitId) => ({
							officeUnitId,
						})),
					},
					relevantAgencies: {
						create: relevantAgencyIds?.map((agencyId) => ({
							agencyId,
						})),
					},
				},
				include: {
					gadPlan: true,
					budgetSource: true,
					responsibleOfficeUnits: {
						include: {
							officeUnit: true,
						},
					},
					relevantAgencies: {
						include: {
							agency: true,
						},
					},
				},
			});

			console.log("Activity created successfully. ID:", activity.id);

			// Only set the GadPlan to ForApproval when this is the first activity
			// and the plan is still in Draft status.
			const gadPlan = await gadPlanService.getById(activity.gadPlanId);
			if (
				gadPlan &&
				Array.isArray(gadPlan.gadActivities) &&
				gadPlan.gadActivities.length === 1 &&
				gadPlan.status === "Draft"
			) {
				console.log("Updating GAD plan status to ForApproval");
				await gadPlanService.update(activity.gadPlanId, {
					status: "ForApproval",
				});
			}

			return activity;
		} catch (prismaError) {
			console.error("=== PRISMA CREATE ERROR ===");
			console.error("Prisma error:", prismaError);
			throw prismaError;
		}
	},

	update: async (id: number, data: UpdateGadActivityInput) => {
		const { responsibleOfficeUnitIds, relevantAgencyIds, ...activityData } =
			data;

		// Build the update data object
		// biome-ignore lint/suspicious/noExplicitAny: Prisma update needs flexible type
		const updateData: any = {
			...activityData,
		};

		// Handle office units update if provided
		if (responsibleOfficeUnitIds !== undefined) {
			updateData.responsibleOfficeUnits = {
				deleteMany: {},
				create: responsibleOfficeUnitIds.map((officeUnitId) => ({
					officeUnitId,
				})),
			};
		}

		// Handle agencies update if provided
		if (relevantAgencyIds !== undefined) {
			updateData.relevantAgencies = {
				deleteMany: {},
				create: relevantAgencyIds.map((agencyId) => ({
					agencyId,
				})),
			};
		}

		return prisma.gadActivity.update({
			where: { id },
			data: updateData,
			include: {
				gadPlan: true,
				budgetSource: true,
				responsibleOfficeUnits: {
					include: {
						officeUnit: true,
					},
				},
				relevantAgencies: {
					include: {
						agency: true,
					},
				},
			},
		});
	},

	updateStatus: async (id: number, status: string) => {
		return prisma.gadActivity.update({
			where: { id },
			// biome-ignore lint/suspicious/noExplicitAny: Prisma enum type casting
			data: { status: status as any },
			include: {
				gadPlan: true,
				budgetSource: {
					select: {
						id: true,
						name: true,
					},
				},
				responsibleOfficeUnits: {
					include: {
						officeUnit: {
							select: {
								id: true,
								name: true,
								type: true,
							},
						},
					},
				},
				relevantAgencies: {
					include: {
						agency: {
							select: {
								id: true,
								name: true,
							},
						},
					},
				},
			},
		});
	},

	delete: async (id: number) => {
		return prisma.gadActivity.delete({
			where: { id },
		});
	},
};
