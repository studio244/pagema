declare global { interface Window { dataLayer?: unknown[]; } }
/** Named object events for GTM; never forwards arbitrary user objects. */
export function pushGtmEvent(event:string,params:Record<string,string|number|null>){
  try{if(typeof window==='undefined')return;window.dataLayer??=[];window.dataLayer.push({event,...params});}catch{/* Analytics must not interrupt the journey. */}
}
