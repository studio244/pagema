import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export const providerQueryKey = ['provider-space'] as const;
export const loadProviderSpace = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
  const db=context.supabase;
  const {data:member,error}=await db.from('provider_memberships').select('*').eq('user_id',context.userId).maybeSingle();
  if(error) throw new Error('Provider membership unavailable');
  if(!member) return {member:null,agency:null,leads:[],creditBalance:null};
  const {data:agency,error:agencyError}=await db.from('agencies').select('id,slug,name,name_ar').eq('id',member.agency_id).single();
  if(agencyError) throw new Error('Agency unavailable');
  const [opportunities,requests,states,offerings]=await Promise.all([
    db.from('agency_opportunities').select('id,full_name,email,phone,city,need_details,offering_slug,created_at').order('created_at',{ascending:false}),
    db.from('preregistrations').select('id,full_name,email,phone,city,need_details,category,created_at').eq('profile','client').eq('source_agency',agency.slug).order('created_at',{ascending:false}),
    db.from('provider_lead_states').select('*').eq('agency_id',member.agency_id),
    db.from('agency_offerings').select('slug,category,label_fr,label_ar')
  ]);
  if(opportunities.error||requests.error||states.error||offerings.error) throw new Error('Requests unavailable');
  const leads=[...(opportunities.data??[]).map(row=>({...row,source:'agency_opportunities' as const,category:row.offering_slug})),...(requests.data??[]).map(row=>({...row,source:'preregistrations' as const}))].map(row=>{
    const state=states.data?.find(s=>s.source===row.source&&s.lead_id===row.id);
    const offering=offerings.data?.find(o=>o.slug===row.category);
    return {...row,category:offering?.category??row.category,serviceFr:offering?.label_fr??null,serviceAr:offering?.label_ar??null,status:state?.status??'nouveau',reason:state?.reason??null};
  }).sort((a,b)=>b.created_at.localeCompare(a.created_at));
  // No credit ledger exists. Do not create one or infer a balance from marketing prices.
  return {member,agency,leads,creditBalance:null};
});
export const updateProviderLead=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({source:z.enum(['agency_opportunities','preregistrations']),id:z.string().uuid(),status:z.enum(['contacte','qualifie','non_abouti']),reason:z.enum(['unreachable','out_of_scope','declined','other']).optional()}).parse(input)).handler(async({data,context})=>{
  const {data:result,error}=await context.supabase.rpc('set_provider_lead_status',{_source:data.source,_lead_id:data.id,_status:data.status,...(data.reason?{_reason:data.reason}:{})});
  if(error)throw new Error('Status change refused');
  return result as {from:string;to:string;reason:string|null};
});
export const linkProviderAgency=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(input=>z.object({email:z.string().email(),agencyId:z.string().uuid(),displayName:z.string().max(120).optional()}).parse(input)).handler(async({data,context})=>{
  const {data:allowed}=await context.supabase.rpc('is_directory_admin');
  if(!allowed)throw new Error('Admin access required');
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  let found:string|undefined;
  for(let page=1;page<=100;page++){
    const {data:users,error}=await supabaseAdmin.auth.admin.listUsers({page,perPage:100});
    if(error)throw new Error('Account lookup failed');
    found=users.users.find(u=>u.email?.toLowerCase()===data.email.toLowerCase())?.id;
    if(found||users.users.length<100)break;
  }
  if(!found)throw new Error('Le prestataire doit d’abord créer son compte.');
  const {error}=await context.supabase.from('provider_memberships').upsert({user_id:found,agency_id:data.agencyId,display_name:data.displayName||null,role:'provider'});
  if(error)throw new Error('Link refused');
  return {ok:true};
});
