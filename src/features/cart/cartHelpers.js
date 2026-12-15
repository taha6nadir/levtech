// Utiliser les données actuelles du produit, ou celles enregistrées dans le panier.
export function resolveCartItems(items, products) {
  return items.map(item => {
    let product = null;
    if (Array.isArray(products)) {
      product = products.find(entry => entry.id === item.productId);
    }
    let stock = product?.stock ?? item.stock;
    const price = product?.price ?? item.unitPrice;
    if (stock == null || !Number.isFinite(Number(stock))) {
      stock = null;
    } else {
      stock = Math.max(0, Math.floor(Number(stock)));
    }
    return {
      ...item,
      productName: product?.name ?? item.productName ?? "Product",
      unitPrice: price == null ? NaN : Number(price),
      image: product?.image ?? item.image ?? "",
      stock,
      unavailable: product?.isActive === false
    };
  });
}

export function getCartError(items) {
  for (const item of items) {
    if (item.unavailable) {
      return item.productName + " is no longer available. Remove it from your cart.";
    }
    if (!Number.isInteger(item.quantity) || item.quantity < 1) {
      return "Choose a whole-number quantity for " + item.productName + ".";
    }
    if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
      return "The price for " + item.productName + " is unavailable. Remove it from your cart.";
    }
    if (item.stock !== null && item.quantity > item.stock) {
      return "Not enough stock for " + item.productName + ". Available: " + item.stock + ".";
    }
  }
  return "";
}

export function cartTotal(items) {
  let total = 0;
  for (const item of items) {
    total += item.unitPrice * item.quantity;
  }
  return Math.round(total * 100) / 100;
}
