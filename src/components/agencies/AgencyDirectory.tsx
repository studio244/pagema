import { useEffect, useState } from "react";
import { DirectoryGuide } from "./DirectoryGuide";
import { AgencyFacts } from "./AgencyFacts";
import { AgencyRequestForm } from "./AgencyRequestForm";
import { trackFunnel } from "@/lib/funnel-tracking";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, MapPin } from "lucide-react";
import { DICTS, type Lang } from "@/lib/i18n";
import { CATEGORIES, COVERAGE_CITIES } from "@/lib/catalog";
import type { AgencyOffering } from '@/lib/agencies';
import { Button } from '@/components/ui/button';
import { agencyPath, agencySummary, type Agency } from "@/lib/agencies";
import { whatsappUrl } from "@/lib/whatsapp";
import { Eyebrow, WhatsAppIcon } from "@/components/brand";
import { AGENCIES_COPY, type AgenciesCopy } from "./copy";
import { AgenciesLayout, AgencyBadges, AgencyLogo, AgencyProCta } from "./AgenciesLayout";
import { SiteBreadcrumb } from "@/components/site/SiteBreadcrumb";
import { crumbs, localPath } from "@/components/site/nav";
import { agencyServiceImage } from "./agency-image";
import { FrequentlyAskedQuestions } from "@/components/faq/FrequentlyAskedQuestions";

/** /services and /ar/services: every service with its agency count, then the matching agencies. */
export default function AgencyDirectory({
  lang,
  agencies,
  service,
  offerings = [],
  filters = {},
}: {
  lang: Lang;
  agencies: Agency[];
  /** Selected service (French name), from the URL: /services?service=Nettoyage */
  service: string | undefined;
  offerings?: AgencyOffering[];
  filters?: {city?:string; offering?:string; audience?:string};
}) {
  const copy = AGENCIES_COPY[lang];
  const label = (c: string) => DICTS[lang].categoryLabels[c] ?? c;
  const listPath = lang === "ar" ? "/ar/services" : "/services";
  const navigate=useNavigate();
  const fc = FILTER_COPY[lang];
  const go = (svc?: string, city?: string) =>
    void navigate({ to: listPath, search: { ...(svc ? { service: svc } : {}), ...(city ? { city } : {}) }, resetScroll: false });
  useEffect(() => {
    trackFunnel("view_service", { lang, category: service ?? null, city: filters.city ?? null });
  }, [lang, service, filters.offering, filters.city]);
  const shown = agencies.filter(a=>(!service || a.services.includes(service)) && (!filters.city || a.city===filters.city || a.coverage_cities?.includes(filters.city)) && (!filters.offering || a.offering_slugs?.includes(filters.offering)) && (!filters.audience || offerings.some(o=>o.audience===filters.audience && a.offering_slugs?.includes(o.slug))));
  const inCity = (a: Agency) => !filters.city || a.city === filters.city || !!a.coverage_cities?.includes(filters.city);
  const countFor = (c: string) => agencies.filter((a) => a.services.includes(c) && inCity(a)).length;
  const switchPath = agencyPath(lang === "ar" ? "fr" : "ar");

  return (
    <AgenciesLayout
      lang={lang}
      switchHref={service || Object.keys(filters).length ? `${switchPath}?${new URLSearchParams({...(service?{service}:{}),...filters}).toString()}` : switchPath}
    >
      <section className="border-b-2 border-ink bg-paper-deep">
        <div className="mx-auto max-w-6xl px-5 pt-6 pb-10 lg:pt-8">
          <SiteBreadcrumb lang={lang} items={crumbs(lang).directory} className="mb-8 lg:mb-10" />
          <Eyebrow className="mb-4 text-terra-deep">{copy.eyebrow}</Eyebrow>
          <h1 className="max-w-3xl font-display text-[clamp(2.1rem,5vw,3.6rem)] leading-[1.02] tracking-tight text-balance">
            {copy.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">{copy.intro}</p>

          <Button asChild variant="outline" className="mt-5"><a href="#demande-page">{lang==='ar'?'أشرح حاجتي':'Décrire mon besoin'}</a></Button>
          <form
            role="search"
            aria-label={fc.searchLabel}
            className="mt-8 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
            onSubmit={(e) => e.preventDefault()}
          >
            <label className="text-sm font-semibold">
              {fc.trade}
              <select
                value={service ?? ""}
                onChange={(e) => go(e.target.value || undefined, filters.city)}
                className="mt-1 h-11 w-full border-2 border-ink bg-paper px-3 text-base"
              >
                <option value="">{copy.all}</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {label(c)} ({countFor(c)})
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              {fc.city}
              <select
                value={filters.city ?? ""}
                onChange={(e) => go(service, e.target.value || undefined)}
                className="mt-1 h-11 w-full border-2 border-ink bg-paper px-3 text-base"
              >
                <option value="">{fc.allCities}</option>
                {COVERAGE_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {DICTS[lang].cityLabels[c] ?? c}
                  </option>
                ))}
              </select>
            </label>
            {(service || filters.city || filters.offering || filters.audience) && (
              <Link to={listPath} search={{}} resetScroll={false} className="py-3 text-sm font-semibold text-terra-deep underline-offset-4 hover:underline">
                {copy.clear}
              </Link>
            )}
          </form>
          <nav aria-label={copy.filterLabel} className="mt-5">
            {/* One row that scrolls sideways on phones, wraps on larger screens. */}
            <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              <li className="shrink-0">
                <FilterChip to={listPath} city={filters.city} active={!service} count={agencies.length}>
                  {copy.all}
                </FilterChip>
              </li>
              {CATEGORIES.map((c) => (
                <li key={c} className="shrink-0">
                  <FilterChip to={listPath} service={c} city={filters.city} active={service === c} count={countFor(c)}>
                    {label(c)}
                  </FilterChip>
                </li>
              ))}
            </ul>
          </nav>
          {service==='Assurance' && <div className="mt-6 space-y-4">
            <div className="flex flex-wrap gap-3">
              
              <Button asChild variant="outline"><Link to={listPath} search={{service:'Assurance',city:'Marrakech'}}>{lang==='ar'?'التأمين في مراكش':'Assurance à Marrakech'}</Link></Button>
              <Button asChild variant="outline"><Link to={listPath} search={{service:'Assurance',audience:'professionals'}}>{lang==='ar'?'التأمين للمهنيين':'Assurance pour professionnels'}</Link></Button>
            </div>
            <ul className="flex flex-wrap gap-x-5 gap-y-3">{offerings.filter(o=>o.category==='Assurance').map(o=><li key={o.slug}><Link to={listPath} search={{service:'Assurance',...(filters.city?{city:filters.city}:{}),offering:o.slug}} className="text-sm underline underline-offset-4">{lang==='ar'?o.label_ar:o.label_fr}</Link></li>)}</ul>
          </div>}
          {(!service || service === "Nettoyage") && (
            <p className="mt-6 text-sm text-ink-soft">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em]">
                {copy.localTitle}
              </span>{" "}
              <a
                href={localPath(lang, "/nettoyage-casablanca")}
                className="font-semibold text-ink underline decoration-terra decoration-2 underline-offset-4 hover:text-terra-deep"
              >
                {copy.localCleaning}
              </a>
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-10 lg:py-14" aria-live="polite">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl leading-tight tracking-tight sm:text-3xl">
            {service ? copy.resultsFor(label(service)) : copy.resultsAll}
            <span className="ms-3 align-middle font-mono text-sm font-semibold text-ink-soft">
              {copy.agencies(shown.length)}
            </span>
          </h2>
        </div>

        {shown.length > 0 ? (
          <ul className="grid gap-5">
            {shown.map((agency) => (
              <li key={agency.slug}>
                <AgencyCard agency={agency} lang={lang} copy={copy} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState lang={lang} copy={copy} service={service} city={filters.city} label={label} />
        )}
      </section>
      <DirectoryGuide lang={lang} agencies={agencies}/>
      <section id="demande-page" className="mx-auto max-w-6xl scroll-mt-24 px-5 pb-10"><AgencyRequestForm lang={lang} offerings={[]} services={CATEGORIES} defaultOffering={service??CATEGORIES[0]??''} defaultCity={filters.city??''} embedded/></section>
      <FrequentlyAskedQuestions lang={lang} variant="directory" />
      <AgencyProCta lang={lang} />
    </AgenciesLayout>
  );
}

function FilterChip({
  to,
  service,
  city,
  active,
  count,
  children,
}: {
  to: "/services" | "/ar/services";
  service?: string | undefined;
  city?: string | undefined;
  active: boolean;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      search={{ ...(service ? { service } : {}), ...(city ? { city } : {}) }}
      resetScroll={false}
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center gap-2 whitespace-nowrap border-2 border-ink px-3.5 py-2 text-sm font-semibold transition-colors ${
        active
          ? "bg-ink text-paper"
          : count === 0
            ? "bg-paper text-ink-soft hover:bg-paper-deep"
            : "bg-paper text-ink hover:bg-terra hover:text-paper"
      }`}
    >
      {children}
      <span
        className={`min-w-6 px-1.5 py-0.5 text-center font-mono text-[11px] tabular-nums ${
          active ? "bg-paper/15" : "bg-ink/10"
        }`}
      >
        {count}
      </span>
    </Link>
  );
}

function AgencyCard({
  agency,
  lang,
  copy,
}: {
  agency: Agency;
  lang: Lang;
  copy: AgenciesCopy;
}) {
  const summary = agencySummary(agency, lang);
  const image = agencyServiceImage(agency);
  const to = lang === "ar" ? "/ar/services/$slug" : "/services/$slug";
  return (
    <article className="lift-card group grid h-full overflow-hidden border-2 border-ink bg-paper md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <Link to={to} params={{ slug: agency.slug }} tabIndex={-1} aria-hidden="true" className="relative block min-h-56 overflow-hidden border-b-2 border-ink bg-paper-deep md:min-h-[18rem] md:border-b-0 md:border-e-2">
        <img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute start-4 top-4 grid h-16 min-w-20 place-items-center border-2 border-ink bg-white/95 p-2 shadow-cut backdrop-blur-sm sm:h-[4.5rem] sm:min-w-24 sm:p-2.5">
          <AgencyLogo agency={agency} className="h-full max-h-12 w-full max-w-20" />
        </div>
      </Link>
      <div className="flex min-w-0 flex-col items-start gap-3 p-5 sm:p-7">
        <AgencyBadges agency={agency} lang={lang} />
        <h3 className="font-display text-2xl leading-tight tracking-tight sm:text-3xl">
          <Link to={to} params={{ slug: agency.slug }} className="hover:text-terra-deep focus:outline-none focus-visible:ring-4 focus-visible:ring-terra/40">
            {lang==='ar'?agency.name_ar??agency.name:agency.name}
          </Link>
        </h3>
        {summary && <p className="max-w-2xl leading-relaxed text-ink-soft">{summary}</p>}
        <AgencyFacts agency={agency} lang={lang} />
        <Link to={to} params={{ slug: agency.slug }} className="inline-flex items-center gap-1.5 text-sm font-semibold text-terra-deep">
          {copy.viewAgency}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

function EmptyState({
  lang,
  copy,
  service,
  city,
  label,
}: {
  lang: Lang;
  copy: AgenciesCopy;
  service: string | undefined;
  city: string | undefined;
  label: (c: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const fc = FILTER_COPY[lang];
  const cityLabel = city ? (DICTS[lang].cityLabels[city] ?? city) : null;
  return (
    <div className="border-2 border-dashed border-ink/30 px-6 py-10 text-center">
      <p className="font-display text-2xl leading-tight tracking-tight">
        {service ? copy.emptyTitle(label(service)) : copy.noAgencies}
        {cityLabel ? ` · ${cityLabel}` : ""}
      </p>
      <p className="mx-auto mt-3 max-w-xl leading-relaxed text-ink-soft">{fc.emptyBody}</p>
      {open ? (
        <div className="mx-auto mt-6 max-w-2xl">
          <AgencyRequestForm
            lang={lang}
            offerings={[]}
            services={[...CATEGORIES]}
            defaultOffering={service ?? CATEGORIES[0]!}
            defaultCity={city ?? ""}
            title={fc.formTitle}
            embedded
          />
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="lift border-2 border-ink bg-terra px-5 py-3 font-display leading-tight tracking-tight text-paper"
          >
            {fc.emptyCta}
          </button>
          <a
            href={whatsappUrl(lang, copy.emptyAsk(service ? label(service) : copy.all))}
            target="_blank"
            rel="noopener noreferrer"
            className="lift inline-flex items-center gap-2 border-2 border-ink bg-[#25D366] px-5 py-3 font-display leading-tight tracking-tight text-ink"
          >
            <WhatsAppIcon className="h-5 w-5" />
            {copy.contactPagema}
          </a>
        </div>
      )}
    </div>
  );
}

const FILTER_COPY = {
  fr: {
    searchLabel: "Rechercher un prestataire",
    trade: "Métier",
    city: "Ville",
    allCities: "Toutes les villes",
    emptyBody: "Envoyez quand même votre demande : Page.ma la qualifie et cherche des prestataires compatibles dans votre ville.",
    emptyCta: "Envoyer ma demande à Page.ma",
    formTitle: "Votre demande à Page.ma",
  },
  ar: {
    searchLabel: "ابحث عن مقدّم خدمة",
    trade: "المهنة",
    city: "المدينة",
    allCities: "كل المدن",
    emptyBody: "أرسل طلبك رغم ذلك: تقوم Page.ma بتأهيله والبحث عن مقدّمي خدمات متوافقين في مدينتك.",
    emptyCta: "أرسل طلبي إلى Page.ma",
    formTitle: "طلبك إلى Page.ma",
  },
} as const;
