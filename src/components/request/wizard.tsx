import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { trackFunnel } from "@/lib/funnel-tracking";

export const REQUEST_STEPS = 3;

export const WIZARD_COPY = {
  fr: {
    step: (n: number) => `Étape ${n}/${REQUEST_STEPS}`,
    stepTitles: ["Votre prestation", "Votre ville / zone", "Votre besoin et vos coordonnées"],
    next: "Suivant",
    back: "Retour",
    consent:
      "J'accepte que Page.ma traite mes coordonnées pour répondre à ma demande, conformément à la loi 09-08 (CNDP).",
    required: {
      service: "Choisissez une prestation.",
      other: "Précisez la prestation recherchée.",
      city: "Choisissez une ville.",
      name: "Indiquez votre nom.",
      phone: "Indiquez un numéro de téléphone valide.",
      email: "Indiquez une adresse email valide.",
      need: "Décrivez votre besoin (10 caractères minimum).",
      consent: "Merci d'accepter le traitement de vos coordonnées pour envoyer la demande.",
    },
    submitError:
      "Votre demande n'a pas pu être envoyée. Vérifiez votre connexion et réessayez : vos réponses sont conservées.",
    confirmTitle: "Votre demande est bien enregistrée",
    summary: "Récapitulatif",
    service: "Prestation",
    city: "Ville",
    need: "Besoin",
    noNeed: "Non précisé",
    nextTitle: "Et maintenant ?",
    nextSteps: [
      "Page.ma qualifie votre demande et vérifie votre besoin.",
      "Nous la transmettons ensuite jusqu'à 3 prestataires compatibles, selon leur disponibilité dans votre ville.",
      "S'il y a moins de prestataires disponibles, nous vous le disons clairement.",
    ],
    contactTitle: "Comment nous vous contactons",
    contactBody: (phone: string, email: string) =>
      `Par téléphone ou WhatsApp au ${phone}, ou par email à ${email}.`,
    another: "Faire une autre demande",
  },
  ar: {
    step: (n: number) => `المرحلة ${n}/${REQUEST_STEPS}`,
    stepTitles: ["الخدمة المطلوبة", "مدينتك / منطقتك", "حاجتك ومعلومات التواصل"],
    next: "التالي",
    back: "رجوع",
    consent:
      "أوافق على أن تعالج Page.ma معلومات التواصل الخاصة بي للرد على طلبي، وفقاً للقانون 09-08 (اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي).",
    required: {
      service: "اختر الخدمة.",
      other: "حدّد الخدمة المطلوبة.",
      city: "اختر المدينة.",
      name: "أدخل اسمك.",
      phone: "أدخل رقم هاتف صحيحاً.",
      email: "أدخل بريداً إلكترونياً صحيحاً.",
      need: "صف حاجتك (10 أحرف على الأقل).",
      consent: "يرجى الموافقة على معالجة معلوماتك لإرسال الطلب.",
    },
    submitError: "تعذّر إرسال طلبك. تحقّق من اتصالك وحاول مرة أخرى، إجاباتك محفوظة.",
    confirmTitle: "تم تسجيل طلبك بنجاح",
    summary: "ملخّص الطلب",
    service: "الخدمة",
    city: "المدينة",
    need: "الحاجة",
    noNeed: "غير محدّدة",
    nextTitle: "ماذا بعد؟",
    nextSteps: [
      "تقوم Page.ma بتأهيل طلبك والتحقق من حاجتك.",
      "ثم نرسله إلى ما يصل إلى 3 مقدّمي خدمات متوافقين، حسب توفّرهم في مدينتك.",
      "إذا كان عدد المتوفّرين أقل، سنخبرك بذلك بوضوح.",
    ],
    contactTitle: "كيف سنتواصل معك",
    contactBody: (phone: string, email: string) =>
      `عبر الهاتف أو واتساب على الرقم ${phone}، أو عبر البريد الإلكتروني ${email}.`,
    another: "تقديم طلب آخر",
  },
} as const;

export type WizardCopy = (typeof WIZARD_COPY)[Lang];

export type FieldErrors = Partial<Record<"category" | "other" | "offering" | "city" | "need" | "name" | "phone" | "email" | "consent", string>>;

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Form answers kept in sessionStorage so a reload does not lose them.
 * Read after mount (never during render) to avoid hydration mismatches.
 */
export function usePersistedAnswers<T extends Record<string, unknown>>(key: string, initial: T) {
  const [values, setValues] = useState<T>(initial);
  const loaded = useRef(false);
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(key);
      if (raw) setValues((v) => ({ ...v, ...(JSON.parse(raw) as Partial<T>) }));
    } catch {
      /* storage unavailable */
    }
    loaded.current = true;
  }, [key]);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.sessionStorage.setItem(key, JSON.stringify(values));
    } catch {
      /* storage unavailable */
    }
  }, [key, values]);
  const set = <K extends keyof T>(k: K, v: T[K]) => setValues((prev) => ({ ...prev, [k]: v }));
  const clear = (next: T) => {
    try {
      window.sessionStorage.removeItem(key);
    } catch {
      /* storage unavailable */
    }
    setValues(next);
  };
  return { values, set, setValues, clear };
}

/** Fires start_request once per form mount, on the first interaction. */
export function useStartTracking(lang: Lang) {
  const started = useRef(false);
  return (ctx: { category?: string | null; city?: string | null } = {}) => {
    if (started.current) return;
    started.current = true;
    trackFunnel("start_request", { lang, ...ctx });
  };
}

export function StepIndicator({ step, copy, className = "" }: { step: number; copy: WizardCopy; className?: string }) {
  return (
    <div className={className}>
      <p className="font-mono text-[11px] uppercase tracking-[0.15em]" aria-live="polite">
        {copy.step(step)} · {copy.stepTitles[step - 1]}
      </p>
      <div className="mt-2 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: REQUEST_STEPS }, (_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i < step ? "bg-terra" : "bg-ink/15"}`} />
        ))}
      </div>
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string | null | undefined }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-destructive">
      {message}
    </p>
  );
}

export function RequestConfirmation({
  copy,
  summary,
  contact,
  onReset,
  className = "",
}: {
  copy: WizardCopy;
  summary: { service: string; city: string; need: string };
  contact: { phone: string; email: string };
  onReset: () => void;
  className?: string;
}) {
  const need = summary.need.trim();
  return (
    <div role="status" className={`space-y-4 text-start ${className}`}>
      <p className="font-display text-2xl leading-tight">{copy.confirmTitle}</p>
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.15em] opacity-80">{copy.summary}</p>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          <dt className="font-semibold">{copy.service}</dt>
          <dd>{summary.service}</dd>
          <dt className="font-semibold">{copy.city}</dt>
          <dd>{summary.city}</dd>
          <dt className="font-semibold">{copy.need}</dt>
          <dd className="break-words">{need ? (need.length > 160 ? `${need.slice(0, 160)}…` : need) : copy.noNeed}</dd>
        </dl>
      </div>
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.15em] opacity-80">{copy.nextTitle}</p>
        <ol className="mt-2 list-decimal space-y-1 ps-5 text-sm">
          {copy.nextSteps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </div>
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.15em] opacity-80">{copy.contactTitle}</p>
        <p className="mt-2 text-sm">
          <bdi>{copy.contactBody(contact.phone, contact.email)}</bdi>
        </p>
      </div>
      <button type="button" onClick={onReset} className="text-sm underline underline-offset-4">
        {copy.another}
      </button>
    </div>
  );
}
