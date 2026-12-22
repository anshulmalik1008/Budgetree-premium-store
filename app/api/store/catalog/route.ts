import { NextRequest, NextResponse } from "next/server";
import { getCatalog } from "@/lib/store-data";

export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 120);
  if (q.length < 2) return NextResponse.json({ products: [] });
  const result = await getCatalog({ q, limit: 6 });
  return NextResponse.json({ products: result.products.map(({ id, name, images, price, category }) => ({
    id, name, image: images[0] ?? "", price, category,
  })) });
}
