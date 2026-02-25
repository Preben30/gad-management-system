import "dotenv/config";
import prisma from "../src/config/prisma.js";
import { seedRoles } from "./seeders/role.seeder.js";
import { seedUsers } from "./seeders/user.seeder.js";

async function main() {
	console.log("🌱 Starting seeding process...");

	await seedRoles();
	await seedUsers();

	console.log("✅ All seeders executed successfully!");
}

main()
	.catch((e) => {
		console.error("❌ Seeding error:", e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
