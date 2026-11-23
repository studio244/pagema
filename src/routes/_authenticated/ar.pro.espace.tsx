import {createFileRoute} from '@tanstack/react-router';
import ProviderSpace from '@/components/provider/ProviderSpace';
import {seoHead} from '@/lib/seo';
import {loadProviderSpace,providerQueryKey} from '@/lib/provider.functions';
export const Route=createFileRoute('/_authenticated/ar/pro/espace')({staticData:{sitemap:false},loader:({context})=>context.queryClient.ensureQueryData({queryKey:providerQueryKey,queryFn:()=>loadProviderSpace()}),head:()=>seoHead({lang:'ar',paths:{fr:'/pro/espace',ar:'/ar/pro/espace'},title:'مساحتي المهنية | Page.ma',description:'دخول المهنيين لمتابعة طلبات وكالتهم على Page.ma.',noindex:true}),component:()=> <ProviderSpace lang="ar"/>});
