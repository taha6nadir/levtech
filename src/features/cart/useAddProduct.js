import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addToCart } from './cartSlice';
import { cartPayload, normalizeProduct } from '../products/productAdapter';
export default function useAddProduct(product) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const normalized = normalizeProduct(product);
  const canAdd = Boolean(normalized.id && normalized.isActive && normalized.price > 0);
  return { canAdd, add: () => { if (canAdd) { dispatch(addToCart(cartPayload(product))); navigate('/cart'); } } };
}
