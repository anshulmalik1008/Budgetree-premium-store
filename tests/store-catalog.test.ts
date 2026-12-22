import test from "node:test";
import assert from "node:assert/strict";
import { demoCatalog, demoProducts, discountPercent, money, storeCategories } from "../lib/store-catalog";

test("search matches product names and brands", () => {
  assert.equal(demoCatalog({ q: "moringa" }).total, 1);
  assert.equal(demoCatalog({ q: "Aryavart Farms" }).total, 6);
  assert.equal(demoCatalog({ q: "no-such-product" }).total, 0);
});
test("category filters and pagination work together", () => {
  const result = demoCatalog({ category: "herbal-teas", limit: 2, page: 2 });
  assert.equal(result.total, 1);
  assert.equal(result.page, 1);
  assert.ok(result.products.every(p => p.categorySlug === "herbal-teas"));
  assert.equal(demoCatalog({ page: 999, limit: 2 }).page, 3);
  assert.ok(storeCategories.every(c => demoProducts.some(p => p.categorySlug === c.slug)));
});
test("sorting uses the displayed prices and discounts", () => {
  const low = demoCatalog({ sort: "price-low" }).products;
  assert.ok(low.every((p, i) => !i || p.price >= low[i - 1].price));
  const discounts = demoCatalog({ sort: "discount" }).products;
  assert.ok(discounts.every((p, i) => !i || discountPercent(p) <= discountPercent(discounts[i - 1])));
  assert.equal(new Set(demoProducts.map(p => p.id)).size, demoProducts.length);
  assert.match(money(7499), /7,499/);
});
