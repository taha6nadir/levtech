// Convert the external catalogue schema to the shared commerce schema.
export function normalizeProduct(product) {
  const offers = (Array.isArray(product?.prices) ? product.prices : [])
    .filter(o => o.price !== null && o.price !== '' && Number.isFinite(Number(o.price)) && Number(o.price) > 0)
    .sort((a,b)=>Number(a.price)-Number(b.price));
  const best = offers.find(o=>o.inStock === true) || offers.find(o=>o.inStock !== false) || offers[0];
  const hasNumericStock = product?.stock != null && Number.isInteger(Number(product.stock)) && Number(product.stock) >= 0;
  const stock = hasNumericStock ? Number(product.stock) : best?.inStock === false ? 0 : null;
  return {
    id: String(product?.id ?? ''), slug: product?.slug || String(product?.id ?? ''),
    name: product?.displayName || product?.name || 'Product',
    brand: product?.brand || '', image: product?.imageUrl || product?.officialImage || product?.image || '',
    categoryId: product?.category?.slug || product?.categoryId || '',
    price: best ? Number(best.price) : null, stock,
    isActive: product?.isActive !== false && stock !== 0 && Boolean(best),
    specifications: product?.specs || product?.specifications || {},
  };
}
export function cartPayload(product) {
  const p = normalizeProduct(product);
  return { productId: p.id, slug: p.slug, productName: p.name, unitPrice: p.price, image: p.image, stock: p.stock, quantity: 1 };
}
