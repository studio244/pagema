import { Keyboard, Phone, Riffle } from "@lucasmarkes/hairline/react";
import { CustomFigure } from "@/components/figures/CustomFigure";
import credits from "@/components/figures/credits.js";
import listings from "@/components/figures/listings.js";
import zone from "@/components/figures/zone.js";
import type { Lang } from "@/lib/i18n";

/** Interactive line drawings in the Hairline style; the homepage three are drawn for their text. */
const FIGURES = {
  visibility: {
    custom: listings,
    label: {
      fr: "Un annuaire de fiches : votre entreprise est mise en avant au-dessus des autres",
      ar: "دليل من الملفات: شركتكم تبرز فوق الباقي",
    },
  },
  filter: {
    custom: zone,
    label: {
      fr: "Une carte de demandes : seules celles de votre activité, dans votre zone, remontent vers vous",
      ar: "خريطة طلبات: لا تصلكم إلا طلبات نشاطكم داخل منطقة تدخلكم",
    },
  },
  credits: {
    custom: credits,
    label: {
      fr: "Une pile de crédits répartie entre visibilité, réglages de campagne et opportunités",
      ar: "رصيد يتوزع بين الظهور وإعدادات الحملة والفرص",
    },
  },
  describe: {
    Figure: Keyboard,
    label: {
      fr: "Un clavier : vous décrivez votre besoin",
      ar: "لوحة مفاتيح: تصفون حاجتكم",
    },
  },
  call: {
    Figure: Phone,
    label: {
      fr: "Un téléphone : le besoin est qualifié par un appel",
      ar: "هاتف: يتم التحقق من الطلب بمكالمة",
    },
  },
  compare: {
    Figure: Riffle,
    label: {
      fr: "Des fiches à parcourir : les devis se comparent un à un",
      ar: "بطاقات للتصفح: تُقارن العروض واحدا تلو الآخر",
    },
  },
} as const;

export type StepFigureName = keyof typeof FIGURES;

export function StepFigure({
  name,
  lang,
  className = "",
}: {
  name: StepFigureName;
  lang: Lang;
  className?: string;
}) {
  const entry = FIGURES[name];
  const label = entry.label[lang];
  return (
    <div className={`av-figure ${className}`} dir="ltr">
      {"custom" in entry ? (
        <CustomFigure figure={entry.custom} label={label} />
      ) : (
        <entry.Figure label={label} theme="light" intensity={0.65} play />
      )}
    </div>
  );
}
