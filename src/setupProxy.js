const {createProxyMiddleware}=require('http-proxy-middleware');
module.exports=app=>{
  app.use('/api',createProxyMiddleware({target:'https://vantaspec.com',changeOrigin:true,secure:true,logLevel:'warn',
    onProxyReq(proxyReq){if(process.env.VANTASPEC_API_KEY) proxyReq.setHeader('x-api-key',process.env.VANTASPEC_API_KEY);}
  }));
};
