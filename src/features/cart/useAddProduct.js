import { notify } from '../../components/common/notify';
import { useDispatch,useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addToCart,selectCartItems } from './cartSlice';
import { cartPayload,normalizeProduct } from '../products/productAdapter';
export default function useAddProduct(product){
  const dispatch=useDispatch();
  const navigate=useNavigate();
  const items=useSelector(selectCartItems);
  const isAdmin=useSelector(s=>s.users.users.some(u=>u.id===s.auth.user?.id && u.isActive && u.role==="admin"));
  const p=normalizeProduct(product);
  const quantity=items.find(i=>i.productId===p.id)?.quantity || 0;
  const canAdd=Boolean(!isAdmin && p.id && p.isActive && p.price>0 && (p.stock===null || quantity<p.stock));
  return {canAdd,isAdmin,add:()=>{if(canAdd){dispatch(addToCart(cartPayload(product)));notify('Added to cart');navigate('/cart');}}};
}
