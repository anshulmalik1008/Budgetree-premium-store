import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { storeCategories } from "@/lib/store-catalog";
import { getCurrentCustomerId } from "@/lib/customer-auth";

class OrderInputError extends Error {}
const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const customerName = clean(body.customerName, 100);
    const customerEmail = clean(body.customerEmail, 254).toLowerCase();
    const customerPhone = clean(body.customerPhone, 18);
    const shippingAddress = clean(body.shippingAddress, 300);
    const city = clean(body.city, 100), state = clean(body.state, 100), pincode = clean(body.pincode, 6);
    if (!customerName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) ||
        !/^[0-9+ ()-]{10,18}$/.test(customerPhone) || !shippingAddress || !city || !state || !/^\d{6}$/.test(pincode)) {
      throw new OrderInputError("Please provide valid delivery details.");
    }
    if (body.paymentMethod && body.paymentMethod !== "COD") throw new OrderInputError("Only cash on delivery is available.");
    if (!Array.isArray(body.items) || !body.items.length || body.items.length > 50) throw new OrderInputError("Please provide a valid bag.");
    const quantities = new Map<number, number>();
    for (const item of body.items) {
      const id = Number(item?.productId), quantity = Number(item?.quantity);
      if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99)
        throw new OrderInputError("Invalid product or quantity.");
      quantities.set(id, (quantities.get(id) ?? 0) + quantity);
      if (quantities.get(id)! > 99) throw new OrderInputError("Quantity exceeds the limit.");
    }
    const userId = await getCurrentCustomerId();
    const order = await prisma.$transaction(async tx => {
      const products = await tx.product.findMany({ where: { id: { in: [...quantities.keys()] }, status: "ACTIVE", category: { active: true, slug: { in: storeCategories.map(c => c.slug) } } } });
      if (products.length !== quantities.size) throw new OrderInputError("A product is no longer available.");
      let subtotal = 0;
      const items = [];
      for (const product of products) {
        const quantity = quantities.get(product.id)!;
        const updated = await tx.product.updateMany({ where: { id: product.id, status: "ACTIVE", stock: { gte: quantity } }, data: { stock: { decrement: quantity } } });
        if (updated.count !== 1) throw new OrderInputError(`${product.name} has insufficient stock.`);
        const regular = Number(product.price), sale = Number(product.salePrice);
        const price = sale > 0 && sale < regular ? sale : regular;
        const total = Math.round(price * quantity * 100) / 100;
        subtotal += total;
        items.push({ productId: product.id, productName: product.name, sku: product.sku, quantity, price, total });
      }
      subtotal = Math.round(subtotal * 100) / 100;
      return tx.order.create({ data: {
        orderNumber: `BGT-${crypto.randomUUID().toUpperCase()}`,
        userId, customerName, customerEmail, customerPhone, shippingAddress, city, state, pincode,
        subtotal, shippingFee: 0, discount: 0, total: subtotal,
        paymentMethod: "COD", status: "PENDING", paymentStatus: "PENDING", items: { create: items },
      } });
    });
    return NextResponse.json({ success: true, message: "Order placed successfully.", order: {
      id: order.id, orderNumber: order.orderNumber, total: order.total.toString(), status: order.status,
      paymentStatus: order.paymentStatus,
    } }, { status: 201 });
  } catch (error) {
    if (error instanceof OrderInputError) return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    console.error("Create order failed", error);
    return NextResponse.json({ success: false, message: "Unable to place the order. Please try again." }, { status: 500 });
  }
}
