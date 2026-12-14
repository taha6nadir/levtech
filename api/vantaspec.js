// Read-only catalogue proxy for the GitHub Pages frontend.
module.exports=async function(req,res){
  res.setHeader('Access-Control-Allow-Origin','https://taha6nadir.github.io');
  res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Accept, Content-Type');
  res.setHeader('Vary','Origin');
  if(req.method==='OPTIONS')return res.status(204).end();
  if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'});
  const {path,...params}=req.query;
  const route=Array.isArray(path)?path.join('/'):String(path||'');
  if(!['categories','products/search','mobile/product'].includes(route))return res.status(404).json({error:'Unknown catalogue endpoint'});
  const url=new URL('https://vantaspec.com/api/'+route);
  for(const [k,v] of Object.entries(params))if(['q','category','brand','page','limit','sort','minPrice','maxPrice','slug'].includes(k))url.searchParams.set(k,String(v));
  try{
    const response=await fetch(url,{headers:{Accept:'application/json',...(process.env.VANTASPEC_API_KEY?{'x-api-key':process.env.VANTASPEC_API_KEY}:{})},signal:AbortSignal.timeout(15000)});
    if(!response.ok)return res.status(response.status).json({error:'VantaSpec returned '+response.status});
    const data=await response.json();
    res.setHeader('Cache-Control','public, s-maxage=60');
    return res.status(200).json(data);
  }catch{return res.status(502).json({error:'Catalogue API unavailable'});}
};
