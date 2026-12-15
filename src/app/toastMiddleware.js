// Messages affichés après les actions importantes.
const messages = {
  'cart/addToCart': 'Added to cart',
  'cart/removeFromCart': 'Removed from cart',
  'cart/clearCart': 'Cart cleared',
  'favorites/toggleFavorite': 'Favorites updated',
  'favorites/clearFavorites': 'Favorites cleared',
  'categories/addCategory': 'Category added',
  'categories/updateCategory': 'Category updated',
  'categories/deleteCategory': 'Category deleted',
  'users/addUser': 'Account created',
  'users/updateUser': 'Account updated',
  'users/deleteUser': 'Account deleted',
  'orders/placeOrder': 'Order placed',
  'orders/updateOrderStatus': 'Order updated',
  'orders/cancelOrder': 'Order cancelled',
  'orders/deleteOrder': 'Order deleted',
  'catalog/createProduct': 'Product added',
  'catalog/updateProduct': 'Product updated',
  'catalog/deleteProduct': 'Product removed'
};

// Redux appelle ce middleware pour chaque action.
export default function toastMiddleware() {
  return function (next) {
    return function (action) {
      const result = next(action);
      const message = messages[action.type];
      if (message && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('levtech:toast', { detail: message }));
      }
      return result;
    };
  };
}
