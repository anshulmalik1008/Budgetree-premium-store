import { NextResponse } from "next/server";
import { getCurrentUserId } from "./auth";
import { prisma } from "./prisma";

export async function requireAdmin() {
  try {
    const id = await getCurrentUserId();
    if (id) {
      const user = await prisma.user.findUnique({ where: { id }, select: { role: true } });
      if (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") return null;
    }
  } catch (error) { console.error("Admin authorization unavailable", error); }
  return NextResponse.json({ success: false, message: "Admin sign-in required." }, { status: 401 });
}
