import {useEffect,useState} from 'react';
export default function Feedback(){
  const [notice,setNotice]=useState(null);
  useEffect(()=>{let timer;const receive=e=>{clearTimeout(timer);setNotice(e.detail);timer=setTimeout(()=>setNotice(null),3000);};window.addEventListener('levtech:toast',receive);return()=>{clearTimeout(timer);window.removeEventListener('levtech:toast',receive);};},[]);
  return notice?<div className="levtech-toast" role="status"><span aria-hidden="true">✓</span>{notice}<button aria-label="Dismiss notification" onClick={()=>setNotice(null)}>✕</button></div>:null;
}
