const InventoryUtils = (() => {
  function getStockStatus(product) {
    const quantity = Number(product.quantity);
    const threshold = Number(product.threshold);
    if (quantity <= 0) return "out";
    if (quantity <= threshold) return "low";
    return "in";
  }

  function calculateSummary(products) {
    return products.reduce((summary, product) => {
      const quantity = Number(product.quantity) || 0;
      summary.totalUnits += quantity;
      summary.inventoryValue += quantity * (Number(product.price) || 0);
      if (getStockStatus(product) !== "in") summary.lowStockCount += 1;
      return summary;
    }, { totalProducts: products.length, totalUnits: 0, inventoryValue: 0, lowStockCount: 0 });
  }

  function filterProducts(products, { query = "", category = "", stock = "" } = {}) {
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter(product => {
      const matchesQuery = !normalizedQuery || [product.name, product.sku, product.category]
        .some(value => String(value ?? "").toLowerCase().includes(normalizedQuery));
      return matchesQuery &&
        (!category || product.category === category) &&
        (!stock || getStockStatus(product) === stock);
    });
  }

  function validateProduct(product = {}) {
    if (!String(product.name || "").trim() || !String(product.category || "").trim()) {
      return "Product name and category are required.";
    }

    const hasValue = value => value !== null && value !== undefined && String(value).trim() !== "";
    if (!hasValue(product.price) || !Number.isFinite(Number(product.price)) || Number(product.price) < 0) {
      return "Price must be a non-negative number.";
    }
    if (!hasValue(product.quantity) || !Number.isInteger(Number(product.quantity)) || Number(product.quantity) < 0) {
      return "Quantity must be a non-negative whole number.";
    }
    if (!hasValue(product.threshold) || !Number.isInteger(Number(product.threshold)) || Number(product.threshold) < 0) {
      return "Low-stock threshold must be a non-negative whole number.";
    }
    return "";
  }

  function toCsv(products) {
    const rows = [
      ["Name", "SKU", "Category", "Unit Price", "Quantity", "Low Stock Threshold"],
      ...products.map(product => [product.name, product.sku, product.category, product.price, product.quantity, product.threshold])
    ];
    return rows.map(row => row.map(value =>
      '"' + String(value ?? "").replace(/"/g, '""') + '"'
    ).join(",")).join("\r\n");
  }

  return { getStockStatus, calculateSummary, filterProducts, validateProduct, toCsv };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = InventoryUtils;
}
if (typeof window !== "undefined") {
  window.InventoryUtils = InventoryUtils;
}
