import { createSelector } from '@reduxjs/toolkit';
import { normalizeProduct } from './productAdapter';
const empty = {};
export const selectCommerceProducts = createSelector(
  [s=>s.products?.pages || empty,s=>s.catalog || empty],
  (pages,catalog)=>{
    const products=new Map();
    for(const page of Object.values(pages)) for(const p of page.products || []) products.set(String(p.id),p);
    for(const p of catalog.created || []) products.set(String(p.id),p);
    for(const [id,p] of products) products.set(id,normalizeProduct({...p,...catalog.edits?.[id]}));
    for(const p of catalog.deleted || []) products.set(String(p.id),{id:String(p.id),isActive:false});
    return [...products.values()];
  }
);
