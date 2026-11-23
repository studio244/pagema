import { useEffect, useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { UserRound } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import type { Lang } from '@/lib/i18n';
export function ProviderAccountLink({lang}:{lang:Lang}){
  const [signedIn,setSignedIn]=useState(false);
  const updated=useRouterState({select:s=>s.status});
  useEffect(()=>{let active=true;void supabase.auth.getUser().then(({data})=>{if(active)setSignedIn(Boolean(data.user));});return()=>{active=false;};},[updated]);
  const label=lang==='ar'?(signedIn?'مساحتي المهنية':'دخول المهنيين'):(signedIn?'Mon espace professionnel':'Connexion professionnelle');
  return <Button variant="ghost" size="icon" asChild><Link title={label} aria-label={label} to={lang==='ar'?(signedIn?'/ar/pro/espace':'/ar/pro/connexion'):(signedIn?'/pro/espace':'/pro/connexion')}><UserRound className="h-5 w-5"/></Link></Button>;
}
