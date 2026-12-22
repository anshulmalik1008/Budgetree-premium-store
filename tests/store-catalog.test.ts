import test from "node:test";
import assert from "node:assert/strict";
import { demoCatalog, demoProducts, discountPercent, money, storeCategories } from "../lib/store-catalog";

test("search finds farm products, aliases and Hindi queries", () => {
  assert.equal(demoCatalog({ q: "moringa" }).total, 1);
  assert.equal(demoCatalog({ q: "Aryavart Farms", limit: 48 }).total, 23);
  assert.equal(demoCatalog({ q: "हल्दी" }).total, 2);
  assert.equal(demoCatalog({ q: "तुलसी चाय" }).total, 4);
  assert.equal(demoCatalog({ q: "घानी तेल" }).total, 4);
  assert.equal(demoCatalog({ q: "soap" }).total, 4);
  assert.equal(demoCatalog({ q: "headphones" }).total, 0);
});
test("category filters and pagination work together", () => {
  const result = demoCatalog({ category: "natural-soaps", limit: 2, page: 2 });
  assert.equal(result.total, 4);
  assert.equal(result.products.length, 2);
  assert.ok(result.products.every(p => p.categorySlug === "natural-soaps"));
  assert.equal(demoCatalog({ page: 999, limit: 5 }).page, 5);
  assert.ok(storeCategories.every(c => demoProducts.some(p => p.categorySlug === c.slug)));
});
test("sorting and IDs are consistent", () => {
  const low = demoCatalog({ sort: "price-low", limit: 48 }).products;
  assert.ok(low.every((p, i) => !i || p.price >= low[i - 1].price));
  const discounts = demoCatalog({ sort: "discount", limit: 48 }).products;
  assert.ok(discounts.every((p, i) => !i || discountPercent(p) <= discountPercent(discounts[i - 1])));
  assert.equal(new Set(demoProducts.map(p => p.id)).size, demoProducts.length);
  assert.match(money(7499), /7,499/);
});
