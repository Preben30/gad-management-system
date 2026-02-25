import prisma from "../../src/config/prisma.js";

export async function seedRoles() {
	console.log("🌱 Seeding Roles...");

	await prisma.role.createMany({
		data: [
			{
				name: "GAD Head",
				description: "Head of the Gender and Development office",
			},
			{
				name: "Secretariat",
				description: "Administrative support and documentation",
			},
			{
				name: "Tech Work Group",
				description: "Technical working group for GAD implementation",
			},
			{
				name: "Executive Committee",
				description: "Executive committee for decision making",
			},
			{
				name: "Chairperson",
				description: "Chairperson of the GAD committee",
			},
		],
		skipDuplicates: true,
	});

	console.log("✅ Roles seeded!");
}
