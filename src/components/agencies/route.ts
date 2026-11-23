import { agencyMetadata } from "@/lib/agency-seo";
import { DICTS, type Lang } from "@/lib/i18n";
import { SITE_URL, breadcrumbJsonLd, seoHead } from "@/lib/seo";
import { crumbs } from "@/components/site/nav";
import {
  agencyDescription,
  agencyPath,
  agencySummary,
  websiteHref,
  type Agency,
} from "@/lib/agencies";
import { CATEGORIES, COVERAGE_CITIES } from "@/lib/catalog";
import { AGENCIES_COPY } from "./copy";

export function directoryHead(lang: Lang) {
  const copy = AGENCIES_COPY[lang];
  // ?service=… filters stay on the /services canonical URL.
  return seoHead({
    lang,
    paths: { fr: "/services", ar: "/ar/services" },
    title: copy.meta.title,
    description: copy.meta.description,
    jsonLd: [breadcrumbJsonLd(crumbs(lang).directory)],
  });
}

export function agencyHead(lang: Lang, agency: Agency | undefined) {
  if (!agency) return seoHead({lang,paths:{fr:'/services',ar:'/ar/services'},title:lang==='ar'?'ملف غير متاح | Page.ma':'Fiche indisponible | Page.ma',description:lang==='ar'?'ملف الوكالة غير متاح حالياً.':'Cette fiche agence est indisponible.',noindex:true});
  const copy = AGENCIES_COPY[lang];
  const services = agency.services
    .map((s) => DICTS[lang].categoryLabels[s] ?? s)
    .join(lang === "ar" ? "، " : ", ");
  const name=lang==='ar'?agency.name_ar??agency.name:agency.name;
  const trade=DICTS[lang].categoryLabels[agency.services[0]??'']??agency.services[0]??(lang==='ar'?'خدمات':'Services');
  const city=DICTS[lang].cityLabels[agency.city??'']??agency.city??(lang==='ar'?'المغرب':'Maroc');
  const {title,description}=agencyMetadata(name,trade,city,lang);
  const logo = agency.logo_url ? new URL(agency.logo_url, SITE_URL).toString() : undefined;
  return seoHead({
    lang,
    paths: { fr: agencyPath("fr", agency.slug), ar: agencyPath("ar", agency.slug) },
    title,
    description,
    jsonLd: [
      breadcrumbJsonLd(crumbs(lang).agency(agency.name, agencyPath(lang, agency.slug))),
      {
        "@type": agency.services.includes('Assurance') ? 'InsuranceAgency' : 'LocalBusiness',
        "@id": `${SITE_URL}${agencyPath("fr", agency.slug)}#business`,
        name: agency.name,
        ...(agency.trade_name && {alternateName:agency.trade_name}),
        ...(agency.email && {email:agency.email}),
        ...(agency.coverage_cities?.length && {areaServed:agency.coverage_cities.map(name=>({'@type':'City',name}))}),
        url: SITE_URL + agencyPath(lang, agency.slug),
        ...(logo && { logo, image: logo }),
        ...(agencyDescription(agency, lang) && { description: agencyDescription(agency, lang) }),
        ...(agency.phone && { telephone: agency.phone }),
        ...(agency.website && { sameAs: [websiteHref(agency.website)] }),
        ...((agency.address || agency.city) && {
          address: {
            "@type": "PostalAddress",
            ...(agency.address && { streetAddress: agency.address }),
            ...(agency.city && { addressLocality: agency.city }),
            addressCountry: "MA",
          },
        }),
        knowsAbout: agency.services,
      },
    ],
  });
}

/** Valid ?service= values: the French category names. */
export function validateServiceSearch(search: Record<string, unknown>): { service?: string; city?: string; offering?: string; audience?: string } {
  const service = search["service"];
  return {
    ...(typeof service === 'string' && CATEGORIES.includes(service) ? {service}:{}),
    ...(typeof search['city']==='string'&&COVERAGE_CITIES.includes(search['city'])?{city:search['city']}:{}),
    ...(typeof search['offering']==='string'&&/^[a-z0-9-]{1,100}$/.test(search['offering'])?{offering:search['offering']}:{}),
    ...(search['audience']==='professionals'?{audience:'professionals'}:{})
  };
}
