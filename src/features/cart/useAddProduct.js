import { useDispatch,useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addToCart,selectCartItems } from './cartSlice';
import { cartPayload,normalizeProduct } from '../products/productAdapter';
export default function useAddProduct(product){
  const dispatch=useDispatch();
  const navigate=useNavigate();
  const items=useSelector(selectCartItems);
  const p=normalizeProduct(product);
  const quantity=items.find(i=>i.productId===p.id)?.quantity || 0;
  const canAdd=Boolean(p.id && p.isActive && p.price>0 && (p.stock===null || quantity<p.stock));
  return {canAdd,add:()=>{if(canAdd){dispatch(addToCart(cartPayload(product)));navigate('/cart');}}};
}
