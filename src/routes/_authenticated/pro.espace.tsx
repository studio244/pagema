import {createFileRoute} from '@tanstack/react-router';
import ProviderSpace from '@/components/provider/ProviderSpace';
import {seoHead} from '@/lib/seo';
import {loadProviderSpace,providerQueryKey} from '@/lib/provider.functions';
export const Route=createFileRoute('/_authenticated/pro/espace')({staticData:{sitemap:false},loader:({context})=>context.queryClient.ensureQueryData({queryKey:providerQueryKey,queryFn:()=>loadProviderSpace()}),head:()=>seoHead({lang:'fr',paths:{fr:'/pro/espace',ar:'/ar/pro/espace'},title:'Mon espace professionnel | Page.ma',description:'Accédez aux demandes de votre agence et suivez vos contacts sur Page.ma.',noindex:true}),component:()=> <ProviderSpace lang="fr"/>});
