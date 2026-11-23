import {createFileRoute} from '@tanstack/react-router';
import ProviderLogin from '@/components/provider/ProviderLogin';
import {seoHead} from '@/lib/seo';

export const Route=createFileRoute('/pro_/connexion')({staticData:{sitemap:false},head:()=>seoHead({lang:'fr',paths:{fr:'/pro/connexion',ar:'/ar/pro/connexion'},title:'Connexion professionnelle | Page.ma',description:'Accédez aux demandes de votre agence et suivez vos contacts sur Page.ma.',noindex:true}),component:()=> <ProviderLogin lang="fr"/>});
