import { BadgeCheck, MapPin, MessageSquareText, UsersRound, Wrench } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { DICTS, type Lang } from "@/lib/i18n";
import type { Agency } from "@/lib/agencies";

export const FACTS_COPY = {
  fr: {
    services: "Prestations",
    zone: "Zone couverte",
    trust: "Confiance",
    verified: "Agence vérifiée par Page.ma",
    clients: (n: number) => `${n.toLocaleString("fr-MA")} client${n > 1 ? "s" : ""} généré${n > 1 ? "s" : ""} via Page.ma`,
    contacts: (n: number) => `${n.toLocaleString("fr-MA")} demande${n > 1 ? "s" : ""} de contact`,
    quote: "Demander un devis",
  },
  ar: {
    services: "الخدمات",
    zone: "المنطقة المغطّاة",
    trust: "الثقة",
    verified: "وكالة تحقّقت منها Page.ma",
    clients: (n: number) => `${n.toLocaleString("fr-MA")} عميل عبر Page.ma`,
    contacts: (n: number) => `${n.toLocaleString("fr-MA")} طلب تواصل`,
    quote: "اطلب عرض سعر",
  },
} as const;

/** Cities served: main city first, then coverage cities, without duplicates. */
export function agencyZone(agency: Agency): string[] {
  return [...new Set([agency.city, ...(agency.coverage_cities ?? [])].filter((c): c is string => !!c))];
}

/** One real credibility signal, or null: verified status, then clients, then contacts. Never invented. */
export function agencyCredibility(agency: Agency, lang: Lang, contacts = 0): string | null {
  const c = FACTS_COPY[lang];
  if (agency.is_verified) return c.verified;
  if (agency.show_stats !== false && agency.clients_generated > 0) return c.clients(agency.clients_generated);
  if (agency.show_stats !== false && contacts > 0) return c.contacts(contacts);
  return null;
}

/** Same blocks, same order, on directory cards and profile headers: services, zone, credibility, quote CTA. */
export function AgencyFacts({ agency, lang, contacts = 0, quoteOnPage = false }: { agency: Agency; lang: Lang; contacts?: number; quoteOnPage?: boolean }) {
  const c = FACTS_COPY[lang];
  const t = DICTS[lang];
  const zone = agencyZone(agency).map((z) => t.cityLabels[z] ?? z);
  const trust = agencyCredibility(agency, lang, contacts);
  const row = "flex items-start gap-2 text-sm";
  const lbl = "font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-ink-soft";
  const cta = "lift inline-flex w-full items-center justify-center border-2 border-ink bg-terra px-5 py-3 font-display leading-tight tracking-tight text-paper sm:w-auto";
  return (
    <div className="w-full space-y-3">
      <dl className="grid gap-3">
        <div className={row}>
          <Wrench className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div><dt className={lbl}>{c.services}</dt><dd>{agency.services.map((s) => t.categoryLabels[s] ?? s).join(" · ")}</dd></div>
        </div>
        {zone.length > 0 && (
          <div className={row}>
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div><dt className={lbl}>{c.zone}</dt><dd>{zone.join(" · ")}</dd></div>
          </div>
        )}
        {trust && (
          <div className={row}>
            {agency.is_verified ? <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : agency.clients_generated > 0 ? <UsersRound className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
            <div><dt className={lbl}>{c.trust}</dt><dd>{trust}</dd></div>
          </div>
        )}
      </dl>
      {quoteOnPage ? (
        <a href="#demande-devis" className={cta}>{c.quote}</a>
      ) : (
        <Link to={lang === "ar" ? "/ar/services/$slug" : "/services/$slug"} params={{ slug: agency.slug }} hash="demande-devis" className={cta}>
          {c.quote}
        </Link>
      )}
    </div>
  );
}
