import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, UserRole } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

async function main() {
  const connectionString = process.env.DATABASE_URL;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!connectionString || !email || !password || password.length < 12) {
    throw new Error("Set DATABASE_URL, ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters).");
  }
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new Error("This email already exists. No changes were made.");
    await prisma.user.create({ data: { name: "Store Admin", email, passwordHash: await bcrypt.hash(password, 12), role: UserRole.ADMIN } });
    console.log(`Admin created for ${email}`);
  } finally { await prisma.$disconnect(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
