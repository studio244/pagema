import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
export const Route=createFileRoute('/_authenticated')({staticData:{sitemap:'exclude-subtree'},ssr:false,beforeLoad:async({location})=>{const {data:{user}}=await supabase.auth.getUser();if(!user)throw redirect({to:location.pathname.startsWith('/ar/')?'/ar/pro/connexion':'/pro/connexion'});},component:Outlet});
