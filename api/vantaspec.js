// Server-side Vercel proxy. Only documented catalogue GET endpoints are allowed.
module.exports=async function(req,res){
  if(req.method!=='GET') return res.status(405).json({error:'Method not allowed'});
  const {path,...params}=req.query;
  const route=Array.isArray(path)?path.join('/'):String(path||'');
  if(!/^(categories|products\/search|products\/[a-zA-Z0-9_-]+)$/.test(route)) return res.status(404).json({error:'Unknown catalogue endpoint'});
  const url=new URL('https://vantaspec.com/api/'+route);
  for(const [key,value] of Object.entries(params)) if(['q','category','brand','page','limit','sort','minPrice','maxPrice'].includes(key)) url.searchParams.set(key,String(value));
  try{
    const response=await fetch(url,{headers:{Accept:'application/json',...(process.env.VANTASPEC_API_KEY?{'x-api-key':process.env.VANTASPEC_API_KEY}:{})},signal:AbortSignal.timeout(18000)});
    const data=await response.json();
    res.status(response.status).json(data);
  }catch{res.status(502).json({error:'Catalogue API unavailable'});}
};
