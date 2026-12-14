import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { fetchCategories } from '../../services/api';
function loadOverrides() {
  try { return JSON.parse(localStorage.getItem('levtech:category-overrides')) || {created: [], edits: {}, deleted: []}; }
  catch { return {created: [], edits: {}, deleted: []}; }
}
const overrides = loadOverrides();
function merge(base, local) {
  const deleted = new Set(local.deleted);
  return [...base.filter(c=>!deleted.has(c.id)).map(c=>({...c,...local.edits[c.id]})), ...local.created.filter(c=>!deleted.has(c.id))];
}
export const loadCategories = createAsyncThunk('categories/load', async (_, {signal}) => fetchCategories({signal}), {
  condition: (_, {getState}) => !['loading','ready'].includes(getState().categories.status)
});
const slice = createSlice({
  name: 'categories',
  initialState: { base: [], overrides, categories: merge([],overrides), status:'idle', error:null },
  reducers: {
    addCategory(state, {payload}) { state.overrides.created.push({...payload, slug:payload.slug || payload.id, source:'local'}); state.categories=merge(state.base,state.overrides); },
    updateCategory(state,{payload}) { const local=state.overrides.created.find(c=>c.id===payload.id); if(local) Object.assign(local,payload); else state.overrides.edits[payload.id]={...state.overrides.edits[payload.id],...payload}; state.categories=merge(state.base,state.overrides); },
    deleteCategory(state,{payload}) { state.overrides.created=state.overrides.created.filter(c=>c.id!==payload); if(state.base.some(c=>c.id===payload)) state.overrides.deleted.push(payload); delete state.overrides.edits[payload]; state.categories=merge(state.base,state.overrides); }
  },
  extraReducers:b=>b.addCase(loadCategories.pending,state=>{state.status='loading';state.error=null;}).addCase(loadCategories.fulfilled,(state,{payload})=>{state.base=payload;state.categories=merge(state.base,state.overrides);state.status='ready';}).addCase(loadCategories.rejected,(state,action)=>{state.status='failed';state.error=action.error.message || 'Could not load categories';})
});
export const {addCategory,updateCategory,deleteCategory}=slice.actions;
export const selectCategories=state=>state.categories.categories;
export default slice.reducer;
