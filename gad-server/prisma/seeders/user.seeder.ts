import prisma from "../../src/config/prisma.js";

export async function seedUsers() {
	console.log("🌱 Seeding Users...");

	// Fetch seeded roles
	const gadHead = await prisma.role.findUnique({ where: { name: "GAD Head" } });
	const secretariat = await prisma.role.findUnique({
		where: { name: "Secretariat" },
	});
	const techWorkGroup = await prisma.role.findUnique({
		where: { name: "Tech Work Group" },
	});
	const executiveCommittee = await prisma.role.findUnique({
		where: { name: "Executive Committee" },
	});
	const chairperson = await prisma.role.findUnique({
		where: { name: "Chairperson" },
	});

	await prisma.user.createMany({
		data: [
			{
				email: "gadhead@example.com",
				password: "password123",
				firstName: "John",
				middleName: "Michael",
				lastName: "Doe",
				suffix: "Jr.",
				roleId: gadHead?.id ?? null,
			},
			{
				email: "secretariat@example.com",
				password: "password123",
				firstName: "Jane",
				middleName: "Elizabeth",
				lastName: "Smith",
				suffix: null,
				roleId: secretariat?.id ?? null,
			},
			{
				email: "techwork@example.com",
				password: "password123",
				firstName: "Dan",
				middleName: null,
				lastName: "Bear",
				suffix: null,
				roleId: techWorkGroup?.id ?? null,
			},
			{
				email: "executive@example.com",
				password: "password123",
				firstName: "Sarah",
				middleName: "Ann",
				lastName: "Johnson",
				suffix: null,
				roleId: executiveCommittee?.id ?? null,
			},
			{
				email: "chairperson@example.com",
				password: "password123",
				firstName: "Michael",
				middleName: "James",
				lastName: "Williams",
				suffix: null,
				roleId: chairperson?.id ?? null,
			},
		],
		skipDuplicates: true,
	});

	console.log("✅ Users seeded!");
}
