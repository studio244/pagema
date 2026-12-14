import { useEffect, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SiteHeader } from '@/components/site/SiteHeader';
import type { Lang } from '@/lib/i18n';
export default function ProviderLogin({lang}:{lang:Lang}){
  const ar=lang==='ar',navigate=useNavigate();
  const [signup,setSignup]=useState(false),[pending,setPending]=useState(false),[message,setMessage]=useState(''),[signedIn,setSignedIn]=useState(false);
  const space=ar?'/ar/pro/espace':'/pro/espace';
  useEffect(()=>{void supabase.auth.getUser().then(({data})=>{setSignedIn(Boolean(data.user));});},[]);
  return <div className="brand-v2 min-h-dvh bg-paper text-ink" dir={ar?'rtl':'ltr'}><SiteHeader lang={lang} switchHref={ar?'/pro/connexion':'/ar/pro/connexion'}/><main className="mx-auto max-w-lg px-5 py-12"><h1 className="font-display text-3xl">{ar?'حساب المهني — Page.ma':'Compte professionnel — Page.ma'}</h1>
    {signedIn?<div className="mt-6 flex flex-wrap gap-3"><Button asChild><Link to={space}>{ar?'فتح مساحتي':'Ouvrir mon espace'}</Link></Button><Button variant="outline" onClick={async()=>{await supabase.auth.signOut();setSignedIn(false);}}>{ar?'تسجيل الخروج':'Déconnexion'}</Button></div>:<><div className="mt-6 flex gap-2"><Button variant={!signup?'default':'outline'} onClick={()=>{setSignup(false);setMessage('');}}>{ar?'تسجيل الدخول':'Connexion'}</Button><Button variant={signup?'default':'outline'} onClick={()=>{setSignup(true);setMessage('');}}>{ar?'إنشاء حساب':'Créer un compte'}</Button></div>
    <form className="mt-6 space-y-5" onSubmit={async e=>{e.preventDefault();setPending(true);setMessage('');const f=new FormData(e.currentTarget);const email=String(f.get('email')),password=String(f.get('password'));try{
      if(signup){const {data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+(ar?'/ar/pro/connexion':'/pro/connexion')}});if(error)throw error;if(data.session){await navigate({to:space});return;}setMessage(ar?'تحقّق من بريدك لتأكيد حسابك. سيربط المسؤول حسابك بوكالتك.':'Consultez votre email pour confirmer votre compte. Un administrateur le reliera à votre agence.');}
      else {const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;await navigate({to:space});}
    }catch{setMessage(ar?'تعذّر الدخول. تحقّق من بياناتك وتأكيد البريد ثم أعد المحاولة.':'Connexion impossible. Vérifiez vos identifiants et la confirmation de votre email, puis réessayez.');}finally{setPending(false);}}}>
      <label className="block">{ar?'البريد الإلكتروني':'Email'}<Input className="mt-2" name="email" type="email" autoComplete="email" dir="ltr" required/></label><label className="block">{ar?'كلمة المرور':'Mot de passe'}<Input className="mt-2" name="password" type="password" autoComplete={signup?'new-password':'current-password'} minLength={8} required/></label><Button type="submit" disabled={pending}>{pending?(ar?'جارٍ الإرسال…':'En cours…'):signup?(ar?'إنشاء حساب':'Créer mon compte'):(ar?'تسجيل الدخول':'Se connecter')}</Button>
    </form></>}{message&&<p role="status" className="mt-5">{message}</p>}</main></div>;
}
