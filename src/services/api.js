import axios from 'axios';
const isGitHubPages = process.env.NODE_ENV === 'production' && window.location.hostname.endsWith('.github.io');
const api = axios.create({baseURL:isGitHubPages ? 'https://levtech-lake.vercel.app' : (process.env.REACT_APP_API_BASE || ''),timeout:20000});
function checked(data) {
  if (!data || typeof data === 'string') throw new Error('The VantaSpec API proxy returned an invalid response.');
  return data;
}
export async function fetchProducts({category,page=1,limit=24,q,sort,brand,minPrice,maxPrice,signal}={}) {
  const params={page,limit};
  for(const [key,value] of Object.entries({category,q,sort,brand,minPrice,maxPrice})) if(value!==undefined && value!==null && value!=='') params[key]=value;
  const data=checked((await api.get('/api/products/search',{params,signal})).data);
  if(!Array.isArray(data.products)) throw new Error('Invalid products response.');
  return {products:data.products,total:data.total??0,page:data.page??page,totalPages:data.totalPages??1};
}
export async function fetchCategories({signal}={}) {
  const data=checked((await api.get('/api/categories',{signal})).data);
  const list=Array.isArray(data)?data:data.categories;
  if(!Array.isArray(list)) throw new Error('Invalid categories response.');
  return list.filter(c=>c && c.slug).map(c=>({id:String(c.slug),apiId:String(c.id??c.slug),slug:String(c.slug),name:c.name||c.slug,description:c.description||'',image:c.imageUrl||c.image||'',count:typeof c._count==='number'?c._count:c._count?.products??c.productCount??null,source:'api'}));
}
export async function fetchProductBySlug(slug,{signal}={}) {
  const wanted=String(slug||'').trim();
  if(!wanted) return null;
  try {
    const data=checked((await api.get(isGitHubPages ? '/api/mobile/product' : '/api/products/'+encodeURIComponent(wanted),{signal,...(isGitHubPages?{params:{slug:wanted}}:{})})).data);
    const p=data.product||data;
    if(p && (String(p.id)===wanted || p.slug===wanted)) return p;
  } catch(e) {
    if(signal?.aborted || e.code==='ERR_CANCELED') throw e;
    if(e.response?.status!==404 && e.response?.status!==400) throw e;
  }
  const data=await fetchProducts({q:wanted.replace(/-/g,' '),limit:10,signal});
  return data.products.find(p=>String(p.id)===wanted || p.slug===wanted)||null;
}
export default api;
