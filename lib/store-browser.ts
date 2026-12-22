"use client";

import type { StoreProduct } from "./store-catalog";

export type CartLine = { product: StoreProduct; quantity: number };
export type DemoOrder = { orderNumber: string; email: string; total: number; createdAt: string; items: CartLine[]; status: string; demo: true };
const CART = "arya_store_cart_v2";
const SAVED = "arya_store_saved_v2";
const ORDERS = "bps_store_demo_orders_v1";

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value as T[] : [];
  } catch { return []; }
}
function write<T>(key: string, value: T[]) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("store-updated"));
}
export const readCart = () => read<CartLine>(CART);
export const readSaved = () => read<StoreProduct>(SAVED);
export const readDemoOrders = () => read<DemoOrder>(ORDERS);
export function addCart(product: StoreProduct, amount = 1) {
  if (product.stock <= 0) return false;
  const cart = readCart();
  if (cart.some(line => line.product.demo !== product.demo)) return false;
  const existing = cart.find(line => line.product.id === product.id);
  if (existing) {
    existing.product = product;
    existing.quantity = Math.min(product.stock, existing.quantity + amount);
  } else cart.push({ product, quantity: Math.min(product.stock, Math.max(1, amount)) });
  write(CART, cart);
  return true;
}
export function setQuantity(id: string, quantity: number) {
  const cart = readCart().flatMap(line => line.product.id !== id ? [line] :
    quantity <= 0 ? [] : [{ ...line, quantity: Math.min(line.product.stock, Math.max(1, Math.floor(quantity))) }]);
  write(CART, cart);
}
export function clearCart() { write(CART, []); }
export function toggleSaved(product: StoreProduct) {
  const saved = readSaved();
  const exists = saved.some(p => p.id === product.id);
  write(SAVED, exists ? saved.filter(p => p.id !== product.id) : [...saved, product]);
  return !exists;
}
export function saveDemoOrder(order: DemoOrder) {
  write(ORDERS, [order, ...readDemoOrders()].slice(0, 50));
}
