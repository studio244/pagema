import {Link} from '@tanstack/react-router';
import {DICTS,type Lang} from '@/lib/i18n';
import type {Agency} from '@/lib/agencies';
import {DIRECTORY_GUIDE} from './guide-copy';
export function DirectoryGuide({lang,agencies}:{lang:Lang;agencies:Agency[]}){
 const c=DIRECTORY_GUIDE[lang],ar=lang==='ar',path=ar?'/ar/services':'/services';
 const trades=[...new Set(agencies.flatMap(a=>a.services))];
 return <section className="border-t border-ink/20"><div className="mx-auto max-w-6xl px-5 py-10 lg:py-14"><h2 className="font-display text-2xl">{c.title}</h2><div className="mt-5 max-w-3xl space-y-4 leading-relaxed text-ink-soft">{c.paragraphs.map(p=><p key={p}>{p}</p>)}</div><div className="mt-8 grid gap-8 md:grid-cols-3">{trades.map(trade=>{
 const rows=agencies.filter(a=>a.services.includes(trade));const marrakech=rows.some(a=>a.city==='Marrakech'||a.coverage_cities?.includes('Marrakech'));
 return <section key={trade}><h3 className="font-display text-xl">{DICTS[lang].categoryLabels[trade]??trade}</h3><ul className="mt-3 space-y-3">{rows.map(a=><li key={a.slug}><Link className="underline underline-offset-4" to={ar?'/ar/services/$slug':'/services/$slug'} params={{slug:a.slug}}>{ar?a.name_ar??a.name:a.name} — {DICTS[lang].cityLabels[a.city??'']??a.city}</Link></li>)}</ul>{marrakech&&<p className="mt-4"><Link className="underline" to={path} search={{service:trade,city:'Marrakech'}}>{ar?`${DICTS[lang].categoryLabels[trade]??trade} في مراكش`:`${trade} à Marrakech`}</Link></p>}{trade==='Nettoyage'&&rows.some(a=>a.city==='Casablanca')&&<p className="mt-3"><Link className="underline" to={ar?'/ar/nettoyage-casablanca':'/nettoyage-casablanca'}>{ar?'شركة تنظيف في الدار البيضاء':'Société de nettoyage à Casablanca'}</Link></p>}</section>;
 })}</div></div></section>;
}
