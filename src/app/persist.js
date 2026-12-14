// Local persistence for the frontend-only TP. Never use real passwords in this demo.
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{/* Browser storage unavailable. */}};
const accountKey=s=>s.auth.user?.id ? 'user:'+s.auth.user.id : 'guest';
export function loadPersistedState(){
  const state={};
  const users=read('levtech:users',null);
  const session=read('levtech:session',null);
  if(Array.isArray(users))state.users={users};
  if(session && users?.some?.(u=>u.id===session.id&&u.isActive)){
    const {password,...profile}=users.find(u=>u.id===session.id);
    state.auth={user:profile};
  }
  const key=accountKey({auth:state.auth||{}});
  state.cart={items:read('levtech:cart:'+key,key==='guest'?read('cart',[]):[])};
  state.favorites={items:read('levtech:favorites:'+key,[])};
  const catalog=read('vantaspec:catalog',null);
  if(catalog && Array.isArray(catalog.created)&&Array.isArray(catalog.deleted)&&catalog.edits)state.catalog=catalog;
  return state;
}
export function persistState(store){
  let previous=store.getState();
  let owner=accountKey(previous);
  let switching=false;
  const save=s=>{
    write('levtech:users',s.users.users);
    write('levtech:session',s.auth.user?{id:s.auth.user.id}:null);
    write('vantaspec:catalog',s.catalog);
    write('levtech:category-overrides',s.categories.overrides);
    write('levtech:cart:'+owner,s.cart.items);
    write('levtech:favorites:'+owner,s.favorites.items);
  };
  save(previous);
  store.subscribe(()=>{
    if(switching)return;
    let state=store.getState();
    const nextOwner=accountKey(state);
    if(nextOwner!==owner){
      write('levtech:cart:'+owner,previous.cart.items);
      write('levtech:favorites:'+owner,previous.favorites.items);
      const guestCart=owner==='guest'&&state.auth.user?.role==='customer'?previous.cart.items:[];
      const nextCart=read('levtech:cart:'+nextOwner,[]);
      const merged=nextCart.map(i=>({...i}));
      for(const item of guestCart){const found=merged.find(i=>i.productId===item.productId);if(found)found.quantity=Math.min(found.quantity+item.quantity,found.stock??Infinity);else merged.push(item);}
      owner=nextOwner;
      switching=true;
      try{
        store.dispatch({type:'cart/replaceItems',payload:merged});
        store.dispatch({type:'favorites/replaceItems',payload:read('levtech:favorites:'+owner,[])});
        if(guestCart.length)write('levtech:cart:guest',[]);
      }finally{switching=false;}
      state=store.getState();
    }
    if(state.auth!==previous.auth||state.users!==previous.users||state.cart!==previous.cart||state.favorites!==previous.favorites||state.catalog!==previous.catalog||state.categories.overrides!==previous.categories.overrides)save(state);
    previous=state;
  });
}
