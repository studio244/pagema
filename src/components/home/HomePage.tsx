import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Plus } from "lucide-react";
import { FreeMonthCounter } from "@/components/FreeMonthCounter";
import { DICTS, LangContext, useT, type Dict, type Lang } from "@/lib/i18n";
import { WhatsAppIcon } from "@/components/brand";
import { whatsappUrl } from "@/lib/whatsapp";
import { CATEGORIES, COVERAGE_CITIES, INVESTMENT } from "@/lib/catalog";
import { useAutoScroll } from "@/components/site/useAutoScroll";
import { SEED_AGENCIES } from "@/lib/agencies-seed";
import { agencyPath, agencySummary } from "@/lib/agencies";
import { PreregistrationForm } from "./PreregistrationForm";
import { JourneyPreviewSection } from "./JourneyPreview";
import { FrequentlyAskedQuestions } from "@/components/faq/FrequentlyAskedQuestions";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { RichLine } from "@/components/site/RichLine";
import { WhatsAppPhone } from "@/components/site/WhatsAppPhone";
import { StepFigure } from "@/components/site/StepFigure";
import {
  AGENCY_PHOTO_ALTS,
  AGENCY_PHOTO_FOCUS,
  AGENCY_PHOTOS,
  CITY_TILES,
  HERO_SRCSET,
  HOME_MEDIA,
  MEDIA_ALTS,
  PRO_SRCSET,
  SERVICE_CARDS,
} from "./media";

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
        className="brand-v2 home-av min-h-screen bg-paper text-ink font-sans"
      >
        <SiteHeader
          lang={lang}
          switchHref={lang === "ar" ? "/" : "/ar"}
          ctaHref="#section-prestataire"
        />
        <Hero />
        <PartnerStrip />
        <Promises />
        <Services />
        <ClientSection />
        <AutoPurchase />
        <Partners />
        <WhatsAppSection />
        <div className="av-panel av-embed">
          <JourneyPreviewSection onReserve={setJourneySelection} />
        </div>
        <ProSection selection={journeySelection} />
        <Pricing />
        <Coverage />
        <AiFeatures />
        <div className="av-panel av-embed">
          <FrequentlyAskedQuestions lang={lang} variant="home" />
        </div>
        <Closing />
        <SiteFooter lang={lang} page="home" />
        <WhatsAppWidget />
        <MobileBar />
      </div>
    </LangContext.Provider>
  );
}

const PAD = "mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:px-12";
const H2 =
  "font-display text-[clamp(2rem,4.2vw,3.6rem)] leading-[1.04] tracking-tight text-balance";
const BTN = "av-btn av-btn-turq";
const BTN_DARK = "av-btn av-btn-dark";
const BTN_GLASS = "av-btn av-btn-glass";

/** Arrow inside a round badge, at the end of a pill button. */
function Dot() {
  return (
    <span aria-hidden="true" className="av-dot">
      <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" strokeWidth={2.4} />
    </span>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <p className="av-chip">
      <span aria-hidden="true" />
      {children}
    </p>
  );
}

function Hero() {
  const { t, lang } = useT();
  const trades = CATEGORIES.filter((c) => !GRID_EXCLUDED.includes(c));
  return (
    <section className="av-panel av-hero">
      <div className="absolute inset-0 -z-10 overflow-hidden" data-parallax>
        <img
          src={HOME_MEDIA.hero}
          srcSet={HERO_SRCSET}
          sizes="max(100vw, 150svh)"
          alt={t.hero.imgAlt}
          fetchPriority="high"
          className="h-full w-full object-cover object-[60%_20%]"
        />
      </div>
      <div aria-hidden="true" className="av-hero-shade absolute inset-0 -z-10" />
      <div className={`${PAD} flex flex-1 flex-col justify-end gap-5 pt-40 pb-6 lg:pb-8`}>
        <div className="drop">
          <p className="av-chip av-chip-glass">
            <span aria-hidden="true" />
            {t.hero.kicker}
          </p>
        </div>
        <h1 className="max-w-3xl font-display text-[clamp(2.2rem,4.6vw,4rem)] leading-[1.04] tracking-tight text-balance drop [animation-delay:80ms]">
          {highlightWords(t.hero.title, t.hero.titleHighlights)}
        </h1>
        <p className="max-w-xl text-lg leading-relaxed text-white/90 text-pretty drop [animation-delay:160ms]">
          {t.hero.subtitle}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center drop [animation-delay:240ms]">
          <a href={lang === "ar" ? "/ar/services#demande-page" : "#section-client"} className={BTN}>
            {t.hero.secondary}
            <Dot />
          </a>
          <a href={lang === "ar" ? "/ar/pro" : "#section-prestataire"} className={BTN_GLASS}>
            {t.hero.proCta}
          </a>
          <a
            href={lang === "ar" ? "/ar/pro" : "/pro"}
            className="px-2 py-2 text-sm underline underline-offset-4"
          >
            {t.hero.proLink}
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
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-[1.7fr_1fr_1fr_1fr] drop [animation-delay:320ms]">
          <div className="av-glass col-span-2 lg:col-span-1">
            <p className="text-xs font-bold text-terra">{t.hero.offerTag}</p>
            <p className="mt-1.5 text-sm leading-snug">{t.hero.offer}</p>
            <div className="av-counter">
              <FreeMonthCounter lang={lang} />
            </div>
          </div>
          <a href="#section-villes" className="av-glass av-stat">
            <b>{COVERAGE_CITIES.length}</b>
            <span>{t.coverage.cities}</span>
          </a>
          <a href="#section-services" className="av-glass av-stat">
            <b>{trades.length}</b>
            <span>{t.categories.title}</span>
          </a>
          <a href="#section-partenaires" className="av-glass av-stat col-span-2 lg:col-span-1">
            <span className="flex -space-x-2 rtl:space-x-reverse" dir="ltr" aria-hidden="true">
              {SEED_AGENCIES.slice(0, 4).map((a) => (
                <img
                  key={a.slug}
                  src={AGENCY_PHOTOS[a.slug]}
                  alt={AGENCY_PHOTO_ALTS[a.slug]?.[lang] ?? a.name}
                  className="h-10 w-10 rounded-full border-2 border-white/80 object-cover"
                  style={{ objectPosition: AGENCY_PHOTO_FOCUS[a.slug] }}
                />
              ))}
            </span>
            <span>{t.partners.eyebrow}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/** Scrolling band of partner logos. The second copy only fills the loop. */
function PartnerStrip() {
  const { t } = useT();
  return (
    <div className="av-panel flex items-center gap-8 py-5 ps-5 lg:ps-12">
      <p className="av-mono max-w-[11rem] shrink-0">{t.partners.title}</p>
      <div className="av-marquee" dir="ltr">
        <div>
          {[0, 1, 2, 3].map((copy) => (
            <ul key={copy} aria-hidden={copy > 0}>
              {SEED_AGENCIES.map((a) => (
                <li key={a.slug}>{a.logo_url && <img src={a.logo_url} alt={a.name} />}</li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Words light up one after the other while the visitor scrolls. */
function Scrub({ text, className }: { text: string; className: string }) {
  return (
    <p className={className} data-scrub>
      {text.split(" ").map((word, i) => (
        <span key={i}>
          <span data-word>{word}</span>{" "}
        </span>
      ))}
    </p>
  );
}

function Promises() {
  const { t, lang } = useT();
  const figures = ["visibility", "filter", "credits"] as const;
  return (
    <section id="section-processus" className="av-panel av-section">
      <div className={PAD}>
        <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <Chip>{t.promises.eyebrow}</Chip>
            <Scrub
              text={t.promises.concept}
              className="font-display text-[clamp(2.2rem,4.8vw,4.2rem)] font-medium leading-[1.04] tracking-tight"
            />
          </div>
          <p className="self-end border-t border-[var(--brand-line)] pt-6 text-lg leading-relaxed text-ink-soft text-pretty">
            {t.promises.trust}
          </p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3" data-reveal="cards">
          {t.promises.items.map((s, index) => (
            <div key={s.t} className="av-card flex flex-col gap-3 p-3 pb-6">
              <StepFigure name={figures[index]!} lang={lang} />
              <span className="av-mono px-3 pt-2">0{index + 1}</span>
              <h3 className="px-3 text-xl font-bold leading-snug">{s.t}</h3>
              <p className="px-3 text-sm leading-relaxed text-ink-soft">{s.b}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2" data-reveal="cards">
          {t.promises.pillars.map((p, i) => (
            <div key={p.t} className={`rounded-3xl p-7 lg:p-9 ${i ? "av-tint-1" : "av-dark"}`}>
              <span className="av-tag">{p.tag}</span>
              <h3 className="mt-10 font-display text-3xl leading-tight">{p.t}</h3>
              <p className="mt-3 max-w-md leading-relaxed opacity-85">{p.b}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Trades kept out of the network grid (still selectable in the forms). */
const GRID_EXCLUDED = ["Publicité", INVESTMENT];

function Services() {
  const { t, lang } = useT();
  const href = lang === "ar" ? "/ar/services" : "/services";
  const shown = CATEGORIES.filter((c) => !GRID_EXCLUDED.includes(c));
  const featured = shown.filter((c) => SERVICE_CARDS[c]);
  const others = shown.filter((c) => !SERVICE_CARDS[c]);
  const total = String(featured.length).padStart(2, "0");
  return (
    <section id="section-services" className="av-panel av-hscroll" data-hscroll>
      <div className="av-hscroll-sticky" data-hscroll-sticky>
        <div className={`${PAD} pt-12 lg:pt-8`}>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-col items-start gap-3">
              <p className="av-mono">• {t.categories.eyebrow}</p>
              <h2 className={H2}>{t.categories.title}</h2>
            </div>
            <div className="flex max-w-md flex-col items-start gap-3">
              <p className="leading-relaxed text-ink-soft">{t.categories.body}</p>
              <a href={href} className={BTN_DARK}>
                {t.categories.directoryCta}
                <Dot />
              </a>
            </div>
          </div>
          <div className="av-tabs">
            {featured.map((c, i) => (
              <button key={c} type="button" data-hscroll-tab>
                <span>0{i + 1}</span> {catLabel(t, c)}
              </button>
            ))}
          </div>
        </div>
        <div className="av-hscroll-view" data-hscroll-view>
          <div className="av-hscroll-track" data-hscroll-track>
            {featured.map((c, i) => {
              const card = SERVICE_CARDS[c]!;
              return (
                <a key={c} href={href} className={`av-service av-tint-${(i % 3) + 1}`}>
                  <span className="av-service-photo">
                    <img src={card.photo} alt={card.alt[lang]} loading="lazy" />
                  </span>
                  <span className="flex flex-1 flex-col items-start gap-4 p-3 pt-5 md:p-6">
                    <span className="flex w-full items-center justify-between gap-3">
                      <span className="av-mono" dir="ltr">
                        0{i + 1} / {total}
                      </span>
                      {i < 2 && <span className="av-tag">{t.categories.featured}</span>}
                    </span>
                    <span className="font-display text-[clamp(2rem,3.4vw,3.2rem)] font-medium leading-none">
                      {catLabel(t, c)}
                    </span>
                    <span className="max-w-sm text-lg leading-relaxed text-ink-soft">
                      {card.text[lang]}
                    </span>
                    <span className="av-dot av-dot-lg mt-auto self-end" aria-hidden="true">
                      <ArrowUpRight className="h-5 w-5 rtl:-scale-x-100" />
                    </span>
                  </span>
                </a>
              );
            })}
          </div>
        </div>
        <ul className={`${PAD} flex flex-wrap gap-2 pb-8 lg:pb-6`}>
          {others.map((c) => (
            <li key={c} className="av-pill">
              {catLabel(t, c)}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ClientSection() {
  const { t, lang } = useT();
  return (
    <section id="section-client" className="av-panel av-section av-sand">
      <div className={`${PAD} grid items-start gap-10 lg:grid-cols-2 lg:gap-16`}>
        <div className="flex flex-col items-start gap-5" data-reveal="up">
          <Chip>{t.client.eyebrow}</Chip>
          <h2 className={H2}>
            {t.client.title1}
            <br />
            {t.client.title2}
          </h2>
          <p className="max-w-prose text-lg leading-relaxed text-ink-soft text-pretty">
            {t.client.body}
          </p>
          <NumberedList items={t.client.benefits} />
          <RichLine parts={t.client.browse} className="max-w-prose leading-relaxed text-ink-soft" />
          <p className="text-xs text-ink-soft">{t.client.caption}</p>
          <div className="av-media h-64 w-full lg:h-96" data-parallax>
            <img src={HOME_MEDIA.client} alt={MEDIA_ALTS.client[lang]} loading="lazy" />
          </div>
        </div>
        <div className="lg:sticky lg:top-28" data-reveal="up">
          <PreregistrationForm profile="client" />
        </div>
      </div>
    </section>
  );
}

function NumberedList({ items }: { items: readonly string[] }) {
  return (
    <ol className="w-full border-t border-[var(--brand-line)]">
      {items.map((item, i) => (
        <li key={item} className="flex gap-6 border-b border-[var(--brand-line)] py-4">
          <span className="av-mono pt-1">0{i + 1}</span>
          <span className="leading-relaxed text-pretty">{item}</span>
        </li>
      ))}
    </ol>
  );
}

/** The three automatic-purchase steps, drawn as a timeline that follows the scroll. */
function AutoPurchase() {
  const { t } = useT();
  const a = t.autoPurchase;
  return (
    <section id="section-achat-auto" className="av-panel av-section">
      <div className={PAD}>
        <div
          className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16"
          data-reveal="up"
        >
          <div className="flex flex-col items-start gap-3">
            <p className="av-mono">• {a.eyebrow}</p>
            <h2 className={H2}>
              {a.title1}
              <br />
              {a.title2}
            </h2>
          </div>
          <p className="text-lg leading-relaxed text-ink-soft text-pretty">{a.body}</p>
        </div>
        <div className="av-gantt mt-10" data-gantt>
          <div className="av-gantt-chart" aria-hidden="true">
            {a.steps.map((s, i) => (
              <div key={s.t} data-gantt-bar className={`av-gantt-bar av-tint-${i + 1}`}>
                <span className="av-mono">0{i + 1}</span>
                <span className="truncate">{s.t}</span>
              </div>
            ))}
            <span className="av-gantt-now" data-gantt-now />
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {a.steps.map((s, i) => (
              <div key={s.t} data-gantt-step className="av-gantt-step">
                <span className="av-mono">0{i + 1}</span>
                <h3 className="mt-3 font-display text-2xl leading-tight">{s.t}</h3>
                <p className="mt-2 leading-relaxed opacity-85">{s.b}</p>
              </div>
            ))}
          </div>
        </div>
        <p className="av-note mt-4" data-reveal="up">
          {a.control}
        </p>
      </div>
    </section>
  );
}

function Partners() {
  const { t, lang } = useT();
  const { ref, looped, move } = useAutoScroll<HTMLUListElement>(SEED_AGENCIES.length);
  // The second set only exists in the browser, to make the automatic scroll endless.
  const slides = looped ? [...SEED_AGENCIES, ...SEED_AGENCIES] : SEED_AGENCIES;
  return (
    <section
      id="section-partenaires"
      className="av-panel av-section av-partners"
      aria-labelledby="partners-title"
    >
      <div className={`${PAD} grid gap-8 lg:grid-cols-[0.34fr_0.66fr]`}>
        <div className="flex flex-col items-start gap-4" data-reveal="up">
          <p className="av-mono">• {t.partners.eyebrow}</p>
          <h2 id="partners-title" className={H2}>
            {t.partners.title}
          </h2>
          <div className="mt-auto flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => move(-1)}
              aria-label={lang === "ar" ? "الوكالة السابقة" : "Agence précédente"}
              className="av-round"
            >
              <ArrowLeft aria-hidden="true" className="h-5 w-5 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => move(1)}
              aria-label={lang === "ar" ? "الوكالة التالية" : "Agence suivante"}
              className="av-round av-round-dark"
            >
              <ArrowRight aria-hidden="true" className="h-5 w-5 rtl:rotate-180" />
            </button>
          </div>
        </div>
        <ul ref={ref} className="av-slider" data-reveal="cards">
          {slides.map((agency, index) => {
            const i = index % SEED_AGENCIES.length;
            const copy = index >= SEED_AGENCIES.length;
            return (
              <li key={`${agency.slug}-${copy}`} aria-hidden={copy || undefined}>
                <div className="av-media aspect-[4/5] sm:aspect-auto">
                  <img
                    src={AGENCY_PHOTOS[agency.slug]}
                    alt={AGENCY_PHOTO_ALTS[agency.slug]?.[lang] ?? agency.name}
                    loading="lazy"
                    style={{ objectPosition: AGENCY_PHOTO_FOCUS[agency.slug] }}
                  />
                </div>
                <div
                  className={`flex flex-col items-start gap-4 rounded-3xl p-6 av-tint-${(i % 3) + 1}`}
                >
                  {agency.logo_url && (
                    <span className="rounded-xl bg-white px-3 py-2">
                      <img
                        src={agency.logo_url}
                        alt={agency.name}
                        loading="lazy"
                        className="h-9 w-auto"
                      />
                    </span>
                  )}
                  <p className="font-display text-2xl font-medium leading-tight">{agency.name}</p>
                  <p className="leading-relaxed text-ink-soft">{agencySummary(agency, lang)}</p>
                  <div className="mt-auto flex w-full items-center justify-between gap-3 pt-3">
                    {agency.city && (
                      <span className="av-pill">{t.cityLabels[agency.city] ?? agency.city}</span>
                    )}
                    <a
                      href={agencyPath(lang, agency.slug)}
                      aria-label={agency.name}
                      tabIndex={copy ? -1 : undefined}
                      className="av-dot av-dot-lg ms-auto"
                    >
                      <ArrowUpRight aria-hidden="true" className="h-5 w-5 rtl:-scale-x-100" />
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function WhatsAppSection() {
  const { t, lang } = useT();
  return (
    <section id="section-whatsapp" className="av-panel av-section av-dark">
      <div className={`${PAD} grid items-center gap-10 lg:grid-cols-2 lg:gap-16`}>
        <div className="av-glow flex justify-center rounded-3xl px-6 py-10" data-reveal="up">
          <WhatsAppPhone
            lang={lang}
            side="start"
            label={`${t.whatsapp.chatName}: ${t.whatsapp.message}`}
            className="max-w-[330px]"
          />
        </div>
        <div className="flex flex-col items-start gap-5" data-reveal="up">
          <p className="av-mono">• {t.whatsapp.eyebrow}</p>
          <h2 className={H2}>{t.whatsapp.title}</h2>
          <p className="max-w-prose text-lg leading-relaxed opacity-85">{t.whatsapp.body}</p>
          <NumberedList items={t.whatsapp.features} />
          <a href={lang === "ar" ? "/ar/pro" : "#section-prestataire"} className={BTN}>
            {t.hero.proCta}
            <Dot />
          </a>
        </div>
      </div>
    </section>
  );
}

function ProSection({ selection }: { selection: { category: string; city: string } | null }) {
  const { t, lang } = useT();
  return (
    <section id="section-prestataire" className="av-panel av-section">
      <div className={`${PAD} grid items-start gap-10 lg:grid-cols-2 lg:gap-16`}>
        <div className="order-2 lg:order-1" data-reveal="up">
          <PreregistrationForm
            profile="prestataire"
            {...(selection
              ? { defaultCity: selection.city, defaultCategory: selection.category }
              : {})}
          />
        </div>
        <div className="order-1 flex flex-col items-start gap-5 lg:order-2" data-reveal="up">
          <div className="av-media h-60 w-full lg:h-[26rem]" data-parallax>
            <img
              src={HOME_MEDIA.pro}
              srcSet={PRO_SRCSET}
              sizes="(min-width: 1024px) 1100px, max(600px, 115vw)"
              alt={MEDIA_ALTS.pro[lang]}
              loading="lazy"
              className="object-[40%_50%]"
            />
          </div>
          <Chip>{t.pro.eyebrow}</Chip>
          <h2 className={H2}>
            {t.pro.title1}
            <br />
            {t.pro.title2}
          </h2>
          <p className="max-w-prose text-lg leading-relaxed text-ink-soft text-pretty">
            {t.pro.body}
          </p>
          <NumberedList items={t.pro.benefits} />
          <RichLine parts={t.pro.more} className="max-w-prose leading-relaxed text-ink-soft" />
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const { t } = useT();
  return (
    <section id="section-tarifs" className="av-panel av-section">
      <div className={PAD}>
        <div className="flex flex-col items-start gap-3" data-reveal="up">
          <p className="av-mono">• {t.pricing.eyebrow}</p>
          <h2 className={H2}>{t.pricing.title}</h2>
        </div>
        <div className="av-rail mt-10" data-reveal="cards">
          {t.pricing.plans.map((p, i) => {
            const rec = i === 1;
            return (
              <div key={p.name} className={`av-plan ${rec ? "av-dark" : "av-card"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-2xl">{p.name}</h3>
                  {rec && <span className="av-tag">{t.pricing.recommended}</span>}
                </div>
                <p className="text-sm opacity-80">{p.ideal}</p>
                <p className="mt-4 border-t border-current/15 pt-6 font-display text-5xl font-medium leading-none">
                  <bdi dir="ltr">{p.price}</bdi>{" "}
                  <span className="text-lg">{t.pricing.currency}</span>{" "}
                  <span className="text-sm font-normal opacity-75">{t.pricing.perMonth}</span>
                </p>
                <p className="flex items-center gap-2.5 font-bold">
                  <Check
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0 text-terra-deep"
                    strokeWidth={3}
                  />
                  <span>
                    <bdi dir="ltr">{p.credits}</bdi> {t.pricing.credits}
                  </span>
                </p>
                <p className="mb-4 text-sm opacity-80">{t.pricing.creditsUse}</p>
                <a
                  href="#section-prestataire"
                  className={`${rec ? BTN : BTN_DARK} mt-auto self-start`}
                >
                  {t.cta}
                  <Dot />
                </a>
              </div>
            );
          })}
        </div>
        <div
          className="av-note mt-4 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between"
          data-reveal="up"
        >
          <div className="max-w-2xl">
            <p className="font-display text-2xl font-medium leading-tight">
              {t.pricing.rulesTitle}
            </p>
            <p className="mt-2 text-sm font-normal leading-relaxed text-ink-soft">
              {t.pricing.rulesBody}
            </p>
          </div>
          <dl className="flex shrink-0 flex-wrap gap-8">
            {t.pricing.rules.map((r) => (
              <div key={r.k}>
                <dt className="text-xs font-normal text-ink-soft">{r.k}</dt>
                <dd className="text-lg">{r.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Coverage() {
  const { t, lang } = useT();
  return (
    <section id="section-villes" className="av-panel av-section" aria-labelledby="coverage-title">
      <div className={PAD}>
        <div className="grid gap-6 lg:grid-cols-2 lg:items-end lg:gap-16" data-reveal="up">
          <div className="flex flex-col items-start gap-3">
            <p className="av-mono">• {t.coverage.eyebrow}</p>
            <h2 id="coverage-title" className={H2}>
              25 {t.coverage.cities}
            </h2>
            <p className="font-bold">{t.coverage.tagline}</p>
          </div>
          <div className="flex flex-col items-start gap-3">
            <h3 className="font-display text-2xl font-medium leading-tight">
              {t.coverage.title1} {t.coverage.title2}
            </h3>
            <p className="leading-relaxed text-ink-soft">{t.coverage.body}</p>
            <span className="av-tag">{t.coverage.badge}</span>
          </div>
        </div>
        <div className="mt-10 grid gap-4 lg:grid-cols-3" data-reveal="cards">
          {CITY_TILES.map((tile) => (
            <a key={tile.city} href={tile.href[lang]} className="av-city">
              <img src={tile.photo} alt={tile.alt[lang]} loading="lazy" />
              <span>
                <span className="font-display text-3xl font-medium leading-none">
                  {t.cityLabels[tile.city] ?? tile.city}
                </span>
                <span className="text-sm">{tile.caption[lang]}</span>
              </span>
            </a>
          ))}
          <div className="av-dark flex flex-col justify-between gap-6 rounded-3xl p-6 lg:p-8">
            <p className="font-display text-2xl font-medium leading-tight">{t.coverage.card}</p>
            <ul className="flex flex-wrap gap-1.5 text-xs">
              {COVERAGE_CITIES.map((city) => (
                <li key={city} className="av-city-dot">
                  {t.cityLabels[city] ?? city}
                </li>
              ))}
            </ul>
            <p className="text-sm font-bold text-terra">{t.coverage.strip}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function AiFeatures() {
  const { t } = useT();
  return (
    <section id="section-ia" className="av-panel av-section">
      <div className={`${PAD} grid items-start gap-10 lg:grid-cols-2 lg:gap-16`}>
        <div className="flex flex-col items-start gap-5 lg:sticky lg:top-28" data-reveal="up">
          <Chip>{t.ai.eyebrow}</Chip>
          <h2 className={H2}>
            {t.ai.title1}
            <br />
            {t.ai.title2}
          </h2>
          <span className="av-tag">{t.ai.badge}</span>
          <p className="max-w-prose text-lg leading-relaxed text-ink-soft text-pretty">
            {t.ai.body}
          </p>
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href="#section-prestataire" className={BTN_DARK}>
              {t.cta}
              <Dot />
            </a>
            <a href="#section-client" className="av-btn av-btn-line">
              {t.ai.ctaClient}
            </a>
          </div>
        </div>
        <div className="flex flex-col gap-2" data-reveal="cards">
          {t.ai.features.map((f, index) => (
            <details key={f.title} name="av-ai" open={index === 0} className="av-accordion group">
              <summary>
                <span className="av-mono">0{index + 1}</span>
                <h3 className="flex-1 text-lg font-bold text-pretty">{f.title}</h3>
                <span className="av-pill shrink-0 !text-xs">{t.ai.soon}</span>
                <Plus
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 transition-transform group-open:rotate-45"
                />
              </summary>
              <p>{f.body}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Closing() {
  const { t, lang } = useT();
  return (
    <div className="av-panel av-closing">
      <div className="absolute inset-0 -z-10 overflow-hidden" data-parallax>
        <img
          src={HOME_MEDIA.pro}
          srcSet={PRO_SRCSET}
          sizes="max(1400px, 115vw)"
          alt={MEDIA_ALTS.pro[lang]}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
      <div aria-hidden="true" className="av-closing-shade absolute inset-0 -z-10" />
      <div className={`${PAD} flex flex-col items-start gap-6`} data-reveal="up">
        <span className="av-tag">{t.hero.offerTag}</span>
        <p className="max-w-xl font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.05] text-balance">
          {t.hero.offer}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href="#section-prestataire" className={BTN_DARK}>
            {t.cta}
            <Dot />
          </a>
          <a
            href={lang === "ar" ? "/ar/services#demande-page" : "#section-client"}
            className="av-btn av-btn-line"
          >
            {t.hero.secondary}
          </a>
        </div>
      </div>
    </div>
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
        className={`${BTN} flex-1`}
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
      <span key={i} className="text-terra">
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
