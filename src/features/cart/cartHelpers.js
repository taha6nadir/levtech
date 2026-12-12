// The catalogue belongs to Developer 1. Until it is available, retain the
// snapshot captured when a product was added; unknown stock is not zero stock.
export function resolveCartItems(items, products) {
  return items.map((item) => {
    const product = Array.isArray(products) ? products.find((entry) => entry.id === item.productId) : null;
    const stock = product?.stock ?? item.stock;
    const price = product?.price ?? item.unitPrice;
    return {
      ...item,
      productName: product?.name ?? item.productName ?? "Product",
      unitPrice: price == null ? NaN : Number(price),
      image: product?.image ?? item.image ?? "",
      stock: stock == null || !Number.isFinite(Number(stock)) ? null : Math.max(0, Math.floor(Number(stock))),
      unavailable: product?.isActive === false,
    };
  });
}

export function getCartError(items) {
  for (const item of items) {
    if (item.unavailable) return `${item.productName} is no longer available. Remove it from your cart.`;
    if (!Number.isInteger(item.quantity) || item.quantity < 1) return `Choose a whole-number quantity for ${item.productName}.`;
    if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) return `The price for ${item.productName} is unavailable. Remove it from your cart.`;
    if (item.stock !== null && item.quantity > item.stock) return `Not enough stock for ${item.productName}. Available: ${item.stock}.`;
  }
  return "";
}

export const cartTotal = (items) => Math.round(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) * 100) / 100;
