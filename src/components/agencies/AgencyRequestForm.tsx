import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { sendPreregistrationEmail } from '@/lib/notify.functions';
import { DICTS, type Lang } from '@/lib/i18n';
import { COVERAGE_CITIES } from '@/lib/catalog';
import { OTHER } from '@/lib/other-service';
import type { AgencyOffering } from '@/lib/agencies';
import { trackFunnel } from '@/lib/funnel-tracking';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { EMAIL_RE, type FieldErrors, FieldError, REQUEST_STEPS, RequestConfirmation, StepIndicator, WIZARD_COPY, usePersistedAnswers, useStartTracking } from '@/components/request/wizard';

type Answers = { step: number; offering: string; city: string; need: string; name: string; phone: string; email: string };
const selectClass = 'mt-2 h-9 w-full rounded-md border border-input bg-background px-3';

/**
 * Quote request in 3 steps. With detailed offerings it is saved as a pending opportunity
 * that Page.ma qualifies; otherwise step 1 lists service categories and it is saved as a
 * client preregistration (keeping the source agency when there is one).
 */
export function AgencyRequestForm({lang, offerings, services = [], sourceAgency, defaultOffering, defaultCity='Marrakech', title, embedded=false}: {lang: Lang; offerings: AgencyOffering[]; services?: string[]; sourceAgency?: string; defaultOffering?: string; defaultCity?: string; title?: string; embedded?: boolean}) {
  const t = DICTS[lang].form;
  const w = WIZARD_COPY[lang];
  const ar = lang==='ar';
  const byOffering = offerings.length > 0;
  const initial: Answers = {step:1, offering: defaultOffering ?? (byOffering ? offerings[0]?.slug : services[0]) ?? '', city: defaultCity, need:'', name:'', phone:'', email:''};
  const {values:v, set, clear} = usePersistedAnswers<Answers>(`pagema-agency-request-${sourceAgency ?? 'directory'}`, initial);
  const [consent,setConsent] = useState(false);
  const [errors,setErrors] = useState<FieldErrors>({});
  const [status,setStatus] = useState<'idle'|'sending'|'done'|'error'>('idle');
  const [sent,setSent] = useState<{service:string;city:string;need:string;phone:string;email:string}|null>(null);
  const notify = useServerFn(sendPreregistrationEmail);
  const start = useStartTracking(lang);
  const step = Math.min(Math.max(v.step,1),REQUEST_STEPS);
  const offering = offerings.find(o=>o.slug===v.offering);
  const categoryLabel = (c:string) => DICTS[lang].categoryLabels[c] ?? c;
  const offeringLabel = offering ? (ar?offering.label_ar:offering.label_fr) : categoryLabel(v.offering);
  const category = offering?.category ?? v.offering;
  const ctx = {lang, category: category || null, city: v.city || null};

  const validate = (n:number) => {
    const e: FieldErrors = {};
    if(n===1 && (byOffering ? !offering : !services.includes(v.offering))) e.offering = w.required.service;
    if(n===2 && !v.city) e.city = w.required.city;
    if(n===3){
      if(v.need.trim().length<10) e.need = w.required.need;
      if(!v.name.trim()) e.name = w.required.name;
      if(v.phone.replace(/[^\d]/g,'').length<6) e.phone = w.required.phone;
      if(!EMAIL_RE.test(v.email.trim())) e.email = w.required.email;
      if(!consent) e.consent = w.required.consent;
    }
    return e;
  };

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate(step); setErrors(e);
    if(Object.keys(e).length) return;
    if(step<REQUEST_STEPS){ trackFunnel('step_complete',{...ctx, step}); set('step',step+1); return; }
    setStatus('sending');
    const id = crypto.randomUUID();
    const payload = {id, full_name:v.name.trim(), phone:v.phone.trim(), email:v.email.trim(), city:v.city, offering_slug:v.offering, need_details:v.need.trim(), source_agency:sourceAgency??null, consent:true, consent_at:new Date().toISOString()};
    const {error} = byOffering
      ? await supabase.from('agency_opportunities').insert(payload)
      : await supabase.from('preregistrations').insert({id, profile:'client', full_name:payload.full_name, phone:payload.phone, email:payload.email, city:payload.city, category:v.offering, need_details:payload.need_details, source_agency:payload.source_agency, consent:true, consent_at:payload.consent_at});
    if(error){ console.error('Agency request failed', error.message); setStatus('error'); return; }
    trackFunnel('step_complete',{...ctx, step:3});
    trackFunnel('submit_request',ctx);
    setSent({service:offeringLabel, city:DICTS[lang].cityLabels[v.city]??v.city, need:payload.need_details, phone:payload.phone, email:payload.email});
    setStatus('done'); clear(initial); setConsent(false);
    try {
      await notify({data:{profile:'client',fullName:payload.full_name,phone:payload.phone,email:payload.email,city:payload.city,category,needDetails:byOffering?`${payload.offering_slug} — ${payload.need_details}`:payload.need_details,source:sourceAgency?`Demande fiche ${sourceAgency} ${id}`:`Demande annuaire ${id}`}});
    } catch (emailError) {
      // Saved already: no error shown, to avoid duplicate requests.
      console.error('Notification email failed', emailError);
    }
  }

  return <section id={embedded?undefined:'demande-devis'} className={embedded?'text-start':'mt-10 scroll-mt-24 border-t border-ink/20 px-5 py-8'}>
    <h2 className="text-center font-display text-2xl">{title ?? (ar?'طلب عرض سعر عبر Page.ma':'Demander un devis via Page.ma')}</h2>
    <ol className="mx-auto my-6 grid max-w-4xl gap-3 text-center text-sm text-ink-soft sm:grid-cols-2 lg:grid-cols-4">
      {(ar?['تصف حاجتك','يتحقق Page.ma من الطلب','اختيار مقدّمي الخدمات المتوافقين','إرسال الطلب إلى 3 منهم كحد أقصى حسب التوفّر']:['Vous décrivez votre besoin','Page.ma qualifie la demande','Sélection des prestataires compatibles','Transmission à 3 prestataires maximum, selon disponibilité']).map((s,i)=><li key={s}>{i+1}. {s}</li>)}
    </ol>
    {status==='done' && sent ? <RequestConfirmation copy={w} summary={sent} contact={sent} className="mx-auto max-w-2xl py-4 text-ink" onReset={()=>{setSent(null);setStatus('idle');}}/> :
    <form className="mx-auto grid max-w-2xl gap-4" noValidate onSubmit={submit} onFocusCapture={()=>start({category:v.offering||null, city:v.city||null})}>
      <StepIndicator step={step} copy={w} className="text-ink-soft"/>
      {step===1 && <label className="text-sm">{ar?'الخدمة المطلوبة':'Prestation souhaitée'}<select value={v.offering} onChange={e=>set('offering',e.target.value)} aria-invalid={!!errors.offering} className={selectClass}>{byOffering?offerings.map(o=><option key={o.slug} value={o.slug}>{ar?o.label_ar:o.label_fr}</option>):services.filter(c=>c!==OTHER).map(c=><option key={c} value={c}>{categoryLabel(c)}</option>)}</select><FieldError id="agency-offering-err" message={errors.offering}/></label>}
      {step===2 && <label className="text-sm">{t.city}<select value={v.city} onChange={e=>set('city',e.target.value)} aria-invalid={!!errors.city} className={selectClass}><option value="" disabled>{t.cityPh}</option>{COVERAGE_CITIES.map(c=><option key={c} value={c}>{DICTS[lang].cityLabels[c]??c}</option>)}</select><FieldError id="agency-city-err" message={errors.city}/></label>}
      {step===3 && <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm sm:col-span-2">{ar?'تفاصيل حاجتك':'Décrivez votre besoin'}<Textarea className="mt-2" value={v.need} onChange={e=>set('need',e.target.value)} aria-invalid={!!errors.need} maxLength={2000} rows={4}/><FieldError id="agency-need-err" message={errors.need}/></label>
        <label className="text-sm sm:col-span-2">{t.yourName}<Input className="mt-2" value={v.name} onChange={e=>set('name',e.target.value)} aria-invalid={!!errors.name} autoComplete="name" maxLength={120}/><FieldError id="agency-name-err" message={errors.name}/></label>
        <label className="text-sm">{t.phone}<Input className="mt-2" value={v.phone} onChange={e=>set('phone',e.target.value)} aria-invalid={!!errors.phone} type="tel" dir="ltr" autoComplete="tel" maxLength={40}/><FieldError id="agency-phone-err" message={errors.phone}/></label>
        <label className="text-sm">{t.email}<Input className="mt-2" value={v.email} onChange={e=>set('email',e.target.value)} aria-invalid={!!errors.email} type="email" dir="ltr" autoComplete="email" maxLength={160}/><FieldError id="agency-email-err" message={errors.email}/></label>
        <div className="sm:col-span-2"><label className="flex items-start gap-2 text-sm leading-relaxed"><input type="checkbox" className="mt-1 h-4 w-4 shrink-0" checked={consent} onChange={e=>setConsent(e.target.checked)} aria-invalid={!!errors.consent}/><span>{w.consent}</span></label><FieldError id="agency-consent-err" message={errors.consent}/></div>
      </div>}
      <div className="flex gap-3">
        {step>1 && <Button type="button" variant="outline" className="h-auto py-3" onClick={()=>{setErrors({});set('step',step-1);}}>{w.back}</Button>}
        <Button type="submit" disabled={status==='sending'} className="h-auto flex-1 whitespace-normal py-3">{step<REQUEST_STEPS?w.next:status==='sending'?t.sending:ar?'إرسال طلبي':'Envoyer ma demande'}</Button>
      </div>
      {status==='error'&&<p role="alert" className="text-destructive">{w.submitError}</p>}
    </form>}
  </section>;
}
