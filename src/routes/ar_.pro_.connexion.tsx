import {createFileRoute} from '@tanstack/react-router';
import ProviderLogin from '@/components/provider/ProviderLogin';
import {seoHead} from '@/lib/seo';

export const Route=createFileRoute('/ar_/pro_/connexion')({staticData:{sitemap:false},head:()=>seoHead({lang:'ar',paths:{fr:'/pro/connexion',ar:'/ar/pro/connexion'},title:'دخول المهنيين | Page.ma',description:'دخول المهنيين لمتابعة طلبات وكالتهم على Page.ma.',noindex:true}),component:()=> <ProviderLogin lang="ar"/>});
