// Adapter les données VantaSpec au panier et aux favoris.
export function normalizeProduct(product) {
  let offers = [];
  if (Array.isArray(product?.prices)) {
    offers = product.prices.filter(offer =>
      offer.price !== null && offer.price !== '' &&
      Number.isFinite(Number(offer.price)) && Number(offer.price) > 0
    );
  }
  offers.sort((a, b) => Number(a.price) - Number(b.price));

  // Choisir en priorité une offre disponible.
  let best = offers.find(offer => offer.inStock === true);
  if (!best) best = offers.find(offer => offer.inStock !== false);
  if (!best) best = offers[0];

  let stock = null;
  const numericStock = Number(product?.stock);
  if (product?.stock != null && Number.isInteger(numericStock) && numericStock >= 0) {
    stock = numericStock;
  } else if (best?.inStock === false) {
    stock = 0;
  }

  let price = null;
  if (best) price = Number(best.price);

  return {
    id: String(product?.id ?? ''),
    slug: product?.slug || String(product?.id ?? ''),
    name: product?.displayName || product?.name || 'Product',
    brand: product?.brand || '',
    image: product?.imageUrl || product?.officialImage || product?.image || '',
    categoryId: product?.category?.slug || product?.categoryId || '',
    price,
    stock,
    isActive: product?.isActive !== false && stock !== 0 && Boolean(best),
    specifications: product?.specs || product?.specifications || {}
  };
}

export function cartPayload(product) {
  const p = normalizeProduct(product);
  return {
    productId: p.id,
    slug: p.slug,
    productName: p.name,
    unitPrice: p.price,
    image: p.image,
    stock: p.stock,
    quantity: 1
  };
}
