import test from "node:test";
import assert from "node:assert/strict";
import { demoProducts } from "../lib/store-catalog";
import { addCart, clearCart, readCart, readSaved, setQuantity, toggleSaved, saveDemoOrder, readDemoOrders } from "../lib/store-browser";

test("cart, wishlist and demo orders persist on the current device", () => {
  const values = new Map<string, string>();
  Object.defineProperty(globalThis, "window", { configurable: true, value: new EventTarget() });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  } });
  try {
    const product = demoProducts[0];
    assert.equal(addCart(product), true);
    assert.equal(addCart(product, 2), true);
    assert.equal(readCart()[0].quantity, 3);
    setQuantity(product.id, 2);
    assert.equal(readCart()[0].quantity, 2);
    assert.equal(toggleSaved(product), true);
    assert.equal(readSaved().length, 1);
    assert.equal(toggleSaved(product), false);
    saveDemoOrder({ orderNumber: "DEMO-TEST", email: "test@example.com", total: product.price * 2,
      createdAt: new Date().toISOString(), items: readCart(), status: "Demo confirmed", demo: true });
    clearCart();
    assert.equal(readCart().length, 0);
    assert.equal(readDemoOrders()[0].orderNumber, "DEMO-TEST");
  } finally {
    Reflect.deleteProperty(globalThis, "window");
    Reflect.deleteProperty(globalThis, "localStorage");
  }
});
