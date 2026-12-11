const test = require("node:test");
const assert = require("node:assert/strict");
const {
  getStockStatus,
  calculateSummary,
  filterProducts,
  validateProduct,
  toCsv
} = require("../frontend/inventory-utils.js");

const products = [
  { id: "1", name: "Mouse", sku: "ACC-1", category: "Accessories", price: 10, quantity: 2, threshold: 5 },
  { id: "2", name: "Monitor", sku: "MON-1", category: "Electronics", price: 100, quantity: 8, threshold: 3 },
  { id: "3", name: "Keyboard", sku: "ACC-2", category: "Accessories", price: 25, quantity: 0, threshold: 4 }
];

test("classifies in-stock, low-stock, and out-of-stock products", () => {
  assert.equal(getStockStatus(products[0]), "low");
  assert.equal(getStockStatus(products[1]), "in");
  assert.equal(getStockStatus(products[2]), "out");
});

test("calculates inventory totals and counts low-stock products", () => {
  assert.deepEqual(calculateSummary(products), {
    totalProducts: 3,
    totalUnits: 10,
    inventoryValue: 820,
    lowStockCount: 2
  });
});

test("filters products by case-insensitive search", () => {
  assert.deepEqual(filterProducts(products, { query: "mon" }).map(p => p.id), ["2"]);
});

test("filters products by category and stock status together", () => {
  assert.deepEqual(filterProducts(products, { category: "Accessories", stock: "out" }).map(p => p.id), ["3"]);
});

test("rejects missing names and categories", () => {
  assert.match(validateProduct({ name: "", category: "Accessories", price: 1, quantity: 1, threshold: 1 }), /required/);
});

test("rejects negative prices and fractional quantities", () => {
  assert.match(validateProduct({ name: "Item", category: "Tools", price: -1, quantity: 1, threshold: 1 }), /Price/);
  assert.match(validateProduct({ name: "Item", category: "Tools", price: 1, quantity: 1.5, threshold: 1 }), /Quantity/);
});

test("rejects blank, null, and non-finite numeric values", () => {
  const valid = { name: "Item", category: "Tools", price: 1, quantity: 1, threshold: 1 };
  assert.match(validateProduct({ ...valid, price: "" }), /Price/);
  assert.match(validateProduct({ ...valid, price: "   " }), /Price/);
  assert.match(validateProduct({ ...valid, price: null }), /Price/);
  assert.match(validateProduct({ ...valid, price: Infinity }), /Price/);
  assert.match(validateProduct({ ...valid, quantity: "" }), /Quantity/);
  assert.match(validateProduct({ ...valid, quantity: null }), /Quantity/);
  assert.match(validateProduct({ ...valid, threshold: "" }), /threshold/);
  assert.match(validateProduct({ ...valid, threshold: undefined }), /threshold/);
});

test("accepts valid product data including zero values", () => {
  assert.equal(validateProduct({ name: "Item", category: "Tools", price: 0, quantity: 0, threshold: 0 }), "");
});

test("rejects missing product objects safely", () => {
  assert.match(validateProduct(), /required/);
});

test("escapes quotes and preserves CSV row structure", () => {
  assert.equal(toCsv([{ name: 'Widget "Pro"', sku: "W-1", category: "Tools", price: 5, quantity: 2, threshold: 1 }]),
    '"Name","SKU","Category","Unit Price","Quantity","Low Stock Threshold"\r\n"Widget ""Pro""","W-1","Tools","5","2","1"');
});
