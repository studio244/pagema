import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { FreeMonthCounter } from "@/components/FreeMonthCounter";
import { DICTS, LangContext, useT, type Dict, type Lang } from "@/lib/i18n";
import requestIllustration from "@/assets/process-step-1.png";
import qualifyIllustration from "@/assets/process-step-2.png";
import quotesIllustration from "@/assets/process-step-3.png";
import whatsappMockup from "@/assets/whatsapp-opportunity.png";
import { Benefit, Reveal, WhatsAppIcon } from "@/components/brand";
import { whatsappUrl } from "@/lib/whatsapp";
import { CATEGORIES, COVERAGE_CITIES, INVESTMENT } from "@/lib/catalog";
import { SEED_AGENCIES } from "@/lib/agencies-seed";
import { agencyPath, agencySummary } from "@/lib/agencies";
import { PreregistrationForm } from "./PreregistrationForm";
import { JourneyPreviewSection } from "./JourneyPreview";
import { FrequentlyAskedQuestions } from "@/components/faq/FrequentlyAskedQuestions";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { RichLine } from "@/components/site/RichLine";
import { AGENCY_PHOTOS, CITY_TILES, HOME_MEDIA, SERVICE_CARDS } from "./media";

export default function HomePage({ lang }: { lang: Lang }) {
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const t = DICTS[lang];
  // Activity and city chosen in the journey preview, carried into the provider form.
  const [journeySelection, setJourneySelection] = useState<{
    category: string;
    city: string;
  } | null>(null);

  return (
    <LangContext.Provider value={{ lang, t, setLang: () => {} }}>
      <div
        id="top"
        dir={lang === "ar" ? "rtl" : "ltr"}
        className="brand-v2 home-v2 min-h-screen bg-paper text-ink font-sans"
      >
        <SiteHeader
          lang={lang}
          switchHref={lang === "ar" ? "/" : "/ar"}
          ctaHref="#section-prestataire"
        />
        <Hero />
        <Categories />
        <Coverage />
        <Partners />
        <Promises />
        <JourneyPreviewSection onReserve={setJourneySelection} />
        <WhatsAppSection />
        <ProSection selection={journeySelection} />
        <Pricing />
        <AutoPurchase />
        <ClientSection />
        <AiFeatures />
        <FrequentlyAskedQuestions lang={lang} variant="home" />
        <SiteFooter lang={lang} page="home" />
        <WhatsAppWidget />
        <MobileBar />
      </div>
    </LangContext.Provider>
  );
}

const WRAP = "mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-10";
const BOX = "mx-2.5 rounded-3xl py-14 sm:mx-4 lg:mx-10 lg:rounded-[28px] lg:py-24";
const H2 =
  "font-display text-[clamp(1.8rem,3.6vw,3.1rem)] leading-[1.1] tracking-tight text-balance";
const BTN =
  "inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-[10px] border-[1.5px] px-6 py-3 text-center font-bold leading-snug transition-colors";
const BTN_DARK = `${BTN} border-ink bg-ink text-paper hover:bg-ink/90`;
const BTN_LINE = `${BTN} border-ink bg-paper text-ink hover:bg-paper-deep`;
const BTN_TURQ = `${BTN} border-terra bg-terra text-ink hover:bg-terra-deep`;
const TAG =
  "inline-flex rounded-md bg-[var(--brand-highlight)] px-2.5 py-1 text-xs font-bold text-ink";

function Arrow() {
  return (
    <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 rtl:rotate-180" strokeWidth={2.6} />
  );
}

/** Small label above a section title. */
function Kicker({ children, dark }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-sm font-bold ${dark ? "text-terra" : "text-ink"}`}>
      <span aria-hidden="true" className="h-2.5 w-8 shrink-0 rounded-full bg-terra" />
      <span>{children}</span>
    </p>
  );
}

function Hero() {
  const { t, lang } = useT();

  return (
    <header className="grid items-stretch gap-8 px-5 pt-8 pb-14 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:pe-0 lg:ps-[max(2.5rem,calc((100%-1240px)/2+2.5rem))] lg:pt-14 lg:pb-20">
      <div className="flex max-w-xl flex-col items-start justify-center gap-6">
        <div className="drop">
          <Kicker>{t.hero.kicker}</Kicker>
        </div>
        <h1 className="font-display text-[clamp(2.1rem,4.2vw,3.7rem)] leading-[1.08] tracking-tight text-balance drop [animation-delay:80ms]">
          {highlightWords(t.hero.title, t.hero.titleHighlights)}
        </h1>
        <p className="text-lg leading-relaxed text-ink-soft text-pretty drop [animation-delay:160ms]">
          {t.hero.subtitle}
        </p>
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap drop [animation-delay:240ms]">
          <a
            href={lang === "ar" ? "/ar/services#demande-page" : "#section-client"}
            className={BTN_DARK}
          >
            {t.hero.secondary}
            <Arrow />
          </a>
          <a href={lang === "ar" ? "/ar/pro" : "#section-prestataire"} className={BTN_LINE}>
            {t.hero.proCta}
          </a>
        </div>
        {lang === "ar" && (
          <nav aria-label="الخدمات المحلية" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <a href="/ar/services" className="underline underline-offset-4">
              جميع مقدّمي الخدمات
            </a>
            <a href="/ar/nettoyage-casablanca" className="underline underline-offset-4">
              التنظيف في الدار البيضاء
            </a>
          </nav>
        )}
        <a
          href={lang === "ar" ? "/ar/pro" : "/pro"}
          className="text-sm underline underline-offset-4"
        >
          {t.hero.proLink}
        </a>
        <div className="w-full rounded-2xl border border-[var(--brand-line)] bg-paper-deep p-5">
          <span className={TAG}>{t.hero.offerTag}</span>
          <p className="mt-3 font-semibold leading-relaxed text-pretty">{t.hero.offer}</p>
          <FreeMonthCounter lang={lang} />
        </div>
      </div>
      <div className="relative min-h-[300px] overflow-hidden rounded-2xl lg:min-h-[600px] lg:rounded-none lg:rounded-s-3xl">
        <img
          src={HOME_MEDIA.hero}
          alt={t.hero.imgAlt}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[50%_20%]"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 700 200"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-[12%] h-24 w-full rtl:-scale-x-100"
        >
          <path
            d="M-10 120 C 180 40, 420 40, 710 150"
            fill="none"
            stroke="var(--terra)"
            strokeWidth="16"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </header>
  );
}

/** Trades kept out of the network grid (still selectable in the forms). */
const GRID_EXCLUDED = ["Publicité", INVESTMENT];

function Categories() {
  const { t, lang } = useT();
  const href = lang === "ar" ? "/ar/services" : "/services";
  const shown = CATEGORIES.filter((c) => !GRID_EXCLUDED.includes(c));
  const others = shown.filter((c) => !SERVICE_CARDS[c]);
  return (
    <section className={`${BOX} bg-ink text-paper`}>
      <div className={WRAP}>
        <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
          <Kicker dark>{t.categories.eyebrow}</Kicker>
          <h2 className={H2}>{t.categories.title}</h2>
          <p className="text-lg text-paper/80">{t.categories.body}</p>
        </Reveal>
        <div className="home-rail mt-10 lg:mt-14">
          {shown.map((c, i) => {
            const card = SERVICE_CARDS[c];
            if (!card) return null;
            return (
              <a
                key={c}
                href={href}
                className="group flex flex-col overflow-hidden rounded-[18px] bg-paper text-ink"
              >
                <span className="flex flex-1 items-start justify-between gap-4 p-6 lg:p-7">
                  <span className="flex flex-col items-start gap-2.5">
                    {i < 2 && <span className={TAG}>{t.categories.featured}</span>}
                    <span className="font-display text-2xl font-bold leading-tight">
                      {catLabel(t, c)}
                    </span>
                    <span className="text-sm leading-relaxed text-ink-soft">{card.text[lang]}</span>
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink transition-colors group-hover:bg-ink group-hover:text-paper">
                    <Arrow />
                  </span>
                </span>
                <span className="block h-44 overflow-hidden lg:h-60">
                  <img
                    src={card.photo}
                    alt={card.alt[lang]}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </span>
              </a>
            );
          })}
        </div>
        <ul className="mt-8 flex flex-wrap justify-center gap-3">
          {others.map((c) => (
            <li key={c} className="rounded-lg border border-paper/30 px-4 py-2 text-sm">
              {catLabel(t, c)}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex justify-center">
          <a href={href} className={`${BTN} border-paper/60 text-paper hover:border-paper`}>
            {t.categories.directoryCta}
          </a>
        </div>
      </div>
    </section>
  );
}

function Coverage() {
  const { t, lang } = useT();
  return (
    <section
      id="section-villes"
      className="scroll-mt-24 py-16 lg:py-28"
      aria-labelledby="coverage-title"
    >
      <div className={WRAP}>
        <Reveal className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div className="flex flex-col gap-4">
            <Kicker>{t.coverage.eyebrow}</Kicker>
            <h2 id="coverage-title" className={H2}>
              25 {t.coverage.cities}
            </h2>
            <p className="font-bold">{t.coverage.tagline}</p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <h3 className="font-display text-2xl font-bold leading-tight">
              {t.coverage.title1} {t.coverage.title2}
            </h3>
            <p className="leading-relaxed text-ink-soft">{t.coverage.body}</p>
            <span className={TAG}>{t.coverage.badge}</span>
          </div>
        </Reveal>
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-7">
          {CITY_TILES.map((tile) => (
            <a key={tile.city} href={tile.href[lang]} className="group flex flex-col gap-2">
              <span className="block aspect-square overflow-hidden rounded-[18px]">
                <img
                  src={tile.photo}
                  alt={tile.alt[lang]}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </span>
              <span className="mt-2 font-display text-xl font-bold leading-tight">
                {t.cityLabels[tile.city] ?? tile.city}
              </span>
              <span className="text-sm text-ink-soft">{tile.caption[lang]}</span>
            </a>
          ))}
          <div className="col-span-2 flex flex-col justify-between gap-6 rounded-[18px] bg-paper-deep p-6 lg:p-8">
            <p className="font-display text-2xl font-bold leading-tight">{t.coverage.card}</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-ink-soft">
              {COVERAGE_CITIES.map((city) => (
                <li key={city}>{t.cityLabels[city] ?? city}</li>
              ))}
            </ul>
            <p className="text-sm font-bold">{t.coverage.strip}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Partners() {
  const { t, lang } = useT();
  const track = useRef<HTMLUListElement>(null);
  const move = (step: number) => {
    const el = track.current;
    if (!el) return;
    const width = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? el.clientWidth;
    el.scrollBy({ left: step * (width + 24) * (lang === "ar" ? -1 : 1), behavior: "smooth" });
  };
  const round =
    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink";
  return (
    <section
      id="section-partenaires"
      className={`${BOX} scroll-mt-24 bg-paper-deep`}
      aria-labelledby="partners-title"
    >
      <div className={WRAP}>
        <Reveal className="flex flex-col items-center gap-4 text-center">
          <Kicker>{t.partners.eyebrow}</Kicker>
          <h2 id="partners-title" className={H2}>
            {t.partners.title}
          </h2>
        </Reveal>
        <ul ref={track} className="home-track mt-10">
          {SEED_AGENCIES.map((agency) => (
            <li
              key={agency.slug}
              className="grid overflow-hidden rounded-[20px] bg-paper md:grid-cols-[0.9fr_1.1fr]"
            >
              <img
                src={AGENCY_PHOTOS[agency.slug]}
                alt=""
                loading="lazy"
                className="h-48 w-full object-cover md:h-full md:min-h-[340px]"
              />
              <div className="flex flex-col items-start gap-4 p-6 lg:p-10">
                {agency.logo_url && (
                  <img
                    src={agency.logo_url}
                    alt={agency.name}
                    loading="lazy"
                    className="h-11 w-auto"
                  />
                )}
                <p className="font-display text-2xl font-bold leading-tight">{agency.name}</p>
                <p className="leading-relaxed text-ink-soft">{agencySummary(agency, lang)}</p>
                <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-3 border-t border-[var(--brand-line)] pt-5">
                  {agency.city && (
                    <span className="rounded-lg border border-[var(--brand-line)] px-3 py-2 text-sm">
                      {t.cityLabels[agency.city] ?? agency.city}
                    </span>
                  )}
                  <a
                    href={agencyPath(lang, agency.slug)}
                    aria-label={agency.name}
                    className="ms-auto flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper"
                  >
                    <Arrow />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-center gap-4">
          <button
            type="button"
            onClick={() => move(-1)}
            aria-label={lang === "ar" ? "الوكالة السابقة" : "Agence précédente"}
            className={`${round} bg-paper`}
          >
            <ArrowLeft aria-hidden="true" className="h-5 w-5 rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label={lang === "ar" ? "الوكالة التالية" : "Agence suivante"}
            className={`${round} bg-ink text-paper`}
          >
            <ArrowRight aria-hidden="true" className="h-5 w-5 rtl:rotate-180" />
          </button>
        </div>
      </div>
    </section>
  );
}

function Promises() {
  const { t } = useT();
  const images = [requestIllustration, qualifyIllustration, quotesIllustration];
  return (
    <section id="section-processus" className="scroll-mt-24 py-16 lg:py-28">
      <div className={WRAP}>
        <Reveal className="flex justify-center">
          <Kicker>{t.promises.eyebrow}</Kicker>
        </Reveal>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {t.promises.items.map((s, index) => (
            <Reveal key={index} delay={index * 90} className="flex flex-col gap-3">
              <img
                src={images[index]}
                alt={s.alt}
                loading="lazy"
                width={768}
                height={768}
                className="h-auto w-full rounded-[18px] border border-[var(--brand-line)]"
              />
              <span className="font-display text-lg font-bold">{index + 1}.</span>
              <h3 className="text-xl font-bold leading-snug">{s.t}</h3>
              <p className="leading-relaxed text-ink-soft">{s.b}</p>
            </Reveal>
          ))}
        </div>
        <Reveal delay={100}>
          <p className="mx-auto mt-16 max-w-3xl text-center font-display text-[clamp(1.6rem,3vw,2.5rem)] font-bold leading-tight text-balance">
            {t.promises.concept}
          </p>
        </Reveal>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {t.promises.pillars.map((p) => (
            <div key={p.t} className="rounded-[20px] bg-paper-deep p-7">
              <span className={TAG}>{p.tag}</span>
              <h3 className="mt-4 font-display text-2xl leading-tight">{p.t}</h3>
              <p className="mt-3 leading-relaxed text-ink-soft">{p.b}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-10 max-w-2xl text-center leading-relaxed text-ink-soft text-pretty">
          {t.promises.trust}
        </p>
      </div>
    </section>
  );
}

function WhatsAppSection() {
  const { t, lang } = useT();
  return (
    <section
      id="section-whatsapp"
      className="mx-2.5 mt-16 scroll-mt-24 overflow-hidden rounded-3xl bg-ink pt-14 text-paper sm:mx-4 lg:mx-10 lg:rounded-[28px] lg:pt-0"
    >
      <div className={`${WRAP} grid items-center gap-10 lg:grid-cols-2`}>
        <Reveal className="flex flex-col items-start gap-5 lg:py-20">
          <Kicker dark>{t.whatsapp.eyebrow}</Kicker>
          <h2 className={H2}>{t.whatsapp.title}</h2>
          <p className="max-w-prose text-lg text-paper/80">{t.whatsapp.body}</p>
          <ul className="space-y-3">
            {t.whatsapp.features.map((f) => (
              <Benefit key={f} tone="paper">
                {f}
              </Benefit>
            ))}
          </ul>
          <a href={lang === "ar" ? "/ar/pro" : "#section-prestataire"} className={BTN_TURQ}>
            {t.hero.proCta}
            <Arrow />
          </a>
        </Reveal>
        <div className="relative flex min-h-[380px] items-end justify-center overflow-hidden lg:min-h-[640px] lg:items-center lg:self-stretch">
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[20px] border-terra lg:h-[500px] lg:w-[500px]"
          />
          <img
            src={whatsappMockup}
            alt={`${t.whatsapp.chatName}: ${t.whatsapp.message}`}
            width={400}
            height={636}
            loading="lazy"
            className="relative h-auto w-full max-w-[260px] rounded-t-3xl lg:max-w-xs lg:rounded-3xl"
          />
        </div>
      </div>
    </section>
  );
}

function ProSection({ selection }: { selection: { category: string; city: string } | null }) {
  const { t } = useT();
  return (
    <section id="section-prestataire" className="scroll-mt-24 py-16 lg:py-28">
      <div className={`${WRAP} grid items-start gap-12 lg:grid-cols-2 lg:gap-16`}>
        <Reveal className="order-2 lg:order-1">
          <PreregistrationForm
            profile="prestataire"
            {...(selection
              ? { defaultCity: selection.city, defaultCategory: selection.category }
              : {})}
          />
        </Reveal>
        <Reveal delay={120} className="order-1 flex flex-col items-start gap-5 lg:order-2">
          <img
            src={HOME_MEDIA.pro}
            alt=""
            loading="lazy"
            className="h-56 w-full rounded-[20px] object-cover lg:h-80"
          />
          <Kicker>{t.pro.eyebrow}</Kicker>
          <h2 className={H2}>
            {t.pro.title1}
            <br />
            {t.pro.title2}
          </h2>
          <p className="max-w-prose text-lg leading-relaxed text-ink-soft text-pretty">
            {t.pro.body}
          </p>
          <ul className="max-w-prose space-y-3">
            {t.pro.benefits.map((b) => (
              <Benefit key={b}>{b}</Benefit>
            ))}
          </ul>
          <RichLine parts={t.pro.more} className="max-w-prose leading-relaxed text-ink-soft" />
        </Reveal>
      </div>
    </section>
  );
}

function Pricing() {
  const { t } = useT();
  return (
    <section id="section-tarifs" className={`${BOX} scroll-mt-24 bg-ink text-paper`}>
      <div className={WRAP}>
        <Reveal className="flex flex-col items-center gap-4 text-center">
          <Kicker dark>{t.pricing.eyebrow}</Kicker>
          <h2 className={H2}>{t.pricing.title}</h2>
        </Reveal>
        <div className="home-rail mt-12">
          {t.pricing.plans.map((p, i) => {
            const rec = i === 1;
            return (
              <div
                key={p.name}
                className={`flex flex-col gap-4 rounded-[20px] border-[3px] bg-paper p-7 text-ink lg:p-8 ${rec ? "border-terra" : "border-transparent"}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-2xl">{p.name}</h3>
                  {rec && <span className={TAG}>{t.pricing.recommended}</span>}
                </div>
                <p className="text-sm text-ink-soft">{p.ideal}</p>
                <p className="font-display text-5xl font-bold leading-none">
                  <bdi dir="ltr">{p.price}</bdi>{" "}
                  <span className="text-lg">{t.pricing.currency}</span>
                </p>
                <p className="text-sm text-ink-soft">{t.pricing.perMonth}</p>
                <p className="flex items-center gap-2.5 border-t border-[var(--brand-line)] pt-4 font-bold">
                  <Check
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-terra-deep"
                    strokeWidth={3}
                  />
                  <span>
                    <bdi dir="ltr">{p.credits}</bdi> {t.pricing.credits}
                  </span>
                </p>
                <p className="text-sm text-ink-soft">{t.pricing.creditsUse}</p>
                <a href="#section-prestataire" className={`${rec ? BTN_DARK : BTN_LINE} mt-auto`}>
                  {t.cta}
                </a>
              </div>
            );
          })}
        </div>
        <div className="mt-12 flex flex-col gap-6 border-t border-paper/25 pt-9 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="font-display text-2xl font-bold leading-tight">{t.pricing.rulesTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-paper/80 text-pretty">
              {t.pricing.rulesBody}
            </p>
          </div>
          <dl className="flex shrink-0 flex-wrap gap-6">
            {t.pricing.rules.map((r) => (
              <div key={r.k}>
                <dt className="text-xs text-paper/70">{r.k}</dt>
                <dd className="text-lg font-bold text-terra">{r.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function AutoPurchase() {
  const { t } = useT();
  const a = t.autoPurchase;
  return (
    <section id="section-achat-auto" className="scroll-mt-24 py-16 lg:py-24">
      <div className={WRAP}>
        <Reveal className="flex flex-col items-start gap-4">
          <Kicker>{a.eyebrow}</Kicker>
          <h2 className={H2}>
            {a.title1}
            <br />
            {a.title2}
          </h2>
          <p className="max-w-prose text-lg leading-relaxed text-ink-soft text-pretty">{a.body}</p>
        </Reveal>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {a.steps.map((s, index) => (
            <div key={s.t} className="flex flex-col gap-3">
              <span aria-hidden="true" className="h-1 w-full rounded-full bg-terra" />
              <span className="font-display text-lg font-bold">{index + 1}.</span>
              <h3 className="text-xl font-bold">{s.t}</h3>
              <p className="leading-relaxed text-ink-soft">{s.b}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 rounded-2xl bg-paper-deep p-6 font-semibold leading-relaxed text-pretty">
          {a.control}
        </p>
      </div>
    </section>
  );
}

function ClientSection() {
  const { t } = useT();
  return (
    <section id="section-client" className={`${BOX} scroll-mt-24 bg-paper-deep`}>
      <div className={`${WRAP} grid items-start gap-12 lg:grid-cols-2 lg:gap-16`}>
        <Reveal className="flex flex-col items-start gap-5">
          <img
            src={HOME_MEDIA.client}
            alt=""
            loading="lazy"
            className="h-56 w-full rounded-[20px] object-cover lg:h-80"
          />
          <Kicker>{t.client.eyebrow}</Kicker>
          <h2 className={H2}>
            {t.client.title1}
            <br />
            {t.client.title2}
          </h2>
          <p className="max-w-prose text-lg leading-relaxed text-ink-soft text-pretty">
            {t.client.body}
          </p>
          <ul className="max-w-prose space-y-3">
            {t.client.benefits.map((b) => (
              <Benefit key={b}>{b}</Benefit>
            ))}
          </ul>
          <RichLine parts={t.client.browse} className="max-w-prose leading-relaxed text-ink-soft" />
          <p className="text-xs text-ink-soft">{t.client.caption}</p>
        </Reveal>
        <Reveal delay={120}>
          <PreregistrationForm profile="client" />
        </Reveal>
      </div>
    </section>
  );
}

function AiFeatures() {
  const { t } = useT();
  return (
    <section id="section-ia" className="scroll-mt-24 py-16 lg:py-28">
      <div className={`${WRAP} grid items-start gap-10 lg:grid-cols-2 lg:gap-16`}>
        <Reveal className="flex flex-col items-start gap-5">
          <Kicker>{t.ai.eyebrow}</Kicker>
          <h2 className={H2}>
            {t.ai.title1}
            <br />
            {t.ai.title2}
          </h2>
          <span className={TAG}>{t.ai.badge}</span>
          <p className="max-w-prose text-lg leading-relaxed text-ink-soft text-pretty">
            {t.ai.body}
          </p>
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href="#section-prestataire" className={BTN_DARK}>
              {t.cta}
            </a>
            <a href="#section-client" className={BTN_LINE}>
              {t.ai.ctaClient}
            </a>
          </div>
        </Reveal>
        <ol className="border-t border-[var(--brand-line)]">
          {t.ai.features.map((f, index) => (
            <li key={f.title} className="flex gap-4 border-b border-[var(--brand-line)] py-5">
              <span className="text-sm text-ink-soft">{String(index + 1).padStart(2, "0")}</span>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-pretty">{f.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft text-pretty">{f.body}</p>
              </div>
              <span className="shrink-0 text-xs text-ink-soft">{t.ai.soon}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function WhatsAppWidget() {
  const { t, lang } = useT();
  return (
    <div className="hidden sm:block">
      <a
        href={whatsappUrl(lang)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.whatsappWidget}
        className="wa-widget fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-[#25D366] shadow-lg"
      >
        <WhatsAppIcon className="h-9 w-9" />
      </a>
    </div>
  );
}

/** Thumb-reach actions on phones; replaces the floating WhatsApp button there. */
function MobileBar() {
  const { t, lang } = useT();
  return (
    <div className="sticky bottom-0 z-30 flex gap-2.5 border-t border-[var(--brand-line)] bg-paper/95 px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
      <a
        href={lang === "ar" ? "/ar/services#demande-page" : "#section-client"}
        className={`${BTN_DARK} flex-1`}
      >
        {t.hero.secondary}
      </a>
      <a
        href={whatsappUrl(lang)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.whatsappWidget}
        className="flex w-[52px] shrink-0 items-center justify-center rounded-[10px] bg-[#25D366]"
      >
        <WhatsAppIcon className="h-7 w-7" />
      </a>
    </div>
  );
}

function highlightWords(text: string, words: string[]) {
  return text.split(new RegExp(`(${words.join("|")})`)).map((part, i) =>
    words.includes(part) ? (
      <span
        key={i}
        className="underline decoration-terra decoration-[0.16em] underline-offset-[0.12em]"
      >
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function catLabel(t: Dict, c: string) {
  return t.categoryLabels[c] ?? c;
}
