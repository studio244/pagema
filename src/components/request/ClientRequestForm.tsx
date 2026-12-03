import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { supabase } from "@/integrations/supabase/client";
import { sendPreregistrationEmail } from "@/lib/notify.functions";
import { OTHER, OTHER_MAX_LENGTH, OTHER_TEXT, withOther } from "@/lib/other-service";
import { CATEGORIES, COVERAGE_CITIES, INVESTMENT, REAL_ESTATE } from "@/lib/catalog";
import { FORM_SKINS, type FormSkinName } from "@/components/form-skin";
import { trackFunnel } from "@/lib/funnel-tracking";
import {
  EMAIL_RE,
  type FieldErrors,
  FieldError,
  REQUEST_STEPS,
  RequestConfirmation,
  StepIndicator,
  WIZARD_COPY,
  usePersistedAnswers,
  useStartTracking,
} from "./wizard";

const REAL_ESTATE_INTENTS = [
  "Acheter un bien",
  "Vendre un bien",
  "Louer un bien",
  "Gestion locative / conciergerie",
];
const INVESTMENT_INTENTS = [
  "Investir (rendement locatif)",
  "Acheter pour revendre",
  "Projet de promotion immobilière",
  "Terrain / foncier",
  "Investissement en société / participation",
];

type Answers = {
  step: number;
  category: string;
  otherService: string;
  realEstateIntent: string;
  city: string;
  needDetails: string;
  fullName: string;
  phone: string;
  email: string;
};

/** Client request in 3 steps (service → city → need + contact), used on the homepage and landing pages. */
export function ClientRequestForm({
  source,
  skin = "zine",
  defaultCity = "",
  defaultCategory = CATEGORIES[0]!,
}: {
  source?: string;
  skin?: FormSkinName;
  defaultCity?: string;
  defaultCategory?: string;
}) {
  const { t, lang } = useT();
  const f = t.form;
  const w = WIZARD_COPY[lang];
  const s = FORM_SKINS[skin];
  const initial: Answers = {
    step: 1,
    category: defaultCategory,
    otherService: "",
    realEstateIntent: REAL_ESTATE_INTENTS[0]!,
    city: defaultCity,
    needDetails: "",
    fullName: "",
    phone: "",
    email: "",
  };
  const {
    values: v,
    set,
    clear,
  } = usePersistedAnswers<Answers>(`pagema-client-request-${source ?? "home"}`, initial);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [sent, setSent] = useState<{
    service: string;
    city: string;
    need: string;
    phone: string;
    email: string;
  } | null>(null);
  const start = useStartTracking(lang);
  const id = `client-${source ?? "home"}`.replace(/[^a-z0-9-]/gi, "-");

  useEffect(() => {
    if (defaultCity) set("city", defaultCity);
  }, [defaultCity]);

  const isInvestment = v.category === INVESTMENT;
  const isRealEstate = v.category === REAL_ESTATE || isInvestment;
  const intentOptions = isInvestment ? INVESTMENT_INTENTS : REAL_ESTATE_INTENTS;
  const intentValue = intentOptions.includes(v.realEstateIntent)
    ? v.realEstateIntent
    : intentOptions[0]!;
  const step = Math.min(Math.max(v.step, 1), REQUEST_STEPS);
  const serviceLabel =
    v.category === OTHER ? v.otherService.trim() : (t.categoryLabels[v.category] ?? v.category);

  function validate(n: number): FieldErrors {
    const e: FieldErrors = {};
    if (n === 1) {
      if (!v.category) e.category = w.required.service;
      if (v.category === OTHER && !v.otherService.trim()) e.other = w.required.other;
    }
    if (n === 2 && !v.city) e.city = w.required.city;
    if (n === 3) {
      if (!v.fullName.trim()) e.name = w.required.name;
      if (v.phone.replace(/[^\d]/g, "").length < 6) e.phone = w.required.phone;
      if (!EMAIL_RE.test(v.email.trim())) e.email = w.required.email;
      if (!consent) e.consent = w.required.consent;
    }
    return e;
  }

  function next() {
    const e = validate(step);
    setErrors(e);
    if (Object.keys(e).length) return;
    trackFunnel("step_complete", { lang, step, category: v.category, city: v.city || null });
    set("step", step + 1);
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (step < REQUEST_STEPS) return next();
    const e = validate(3);
    setErrors(e);
    if (Object.keys(e).length) return;
    setStatus("sending");
    const payload = {
      full_name: v.fullName.trim(),
      phone: v.phone.trim(),
      email: v.email.trim(),
      city: v.city.trim(),
      category: withOther(v.category, v.otherService),
      profile: "client",
      company_name: null,
      team_size: null,
      need_details: v.needDetails.trim() || null,
      health_entity_type: null,
      real_estate_intent: isRealEstate ? intentValue : null,
      consent: true,
      consent_at: new Date().toISOString(),
    };
    const { error } = await supabase.from("preregistrations").insert(payload);
    if (error) {
      console.error("Client request failed", error.message);
      setStatus("error");
      return;
    }
    trackFunnel("step_complete", { lang, step: 3, category: v.category, city: v.city });
    trackFunnel("submit_request", { lang, category: v.category, city: v.city });
    setSent({
      service: serviceLabel,
      city: t.cityLabels[v.city] ?? v.city,
      need: v.needDetails,
      phone: payload.phone,
      email: payload.email,
    });
    setStatus("done");
    clear(initial);
    setConsent(false);
    try {
      await sendPreregistrationEmail({
        data: {
          profile: "client",
          fullName: payload.full_name,
          phone: payload.phone,
          email: payload.email,
          city: payload.city,
          category: payload.category,
          companyName: null,
          teamSize: null,
          needDetails: payload.need_details,
          healthEntityType: null,
          realEstateIntent: payload.real_estate_intent,
          source,
        },
      });
    } catch (emailError) {
      // The request is saved: never show an error here, it would cause duplicate submissions.
      console.error("Notification email failed", emailError);
    }
  }

  const backClass = `${s.select} text-center font-semibold`;

  return (
    <div className={s.card}>
      <p className={`${s.header} mb-4`}>
        {f.title.client} · {f.free}
      </p>
      {status === "done" && sent ? (
        <RequestConfirmation
          copy={w}
          summary={sent}
          contact={sent}
          onReset={() => {
            setSent(null);
            setStatus("idle");
          }}
          className={s.done.replace("text-center", "")}
        />
      ) : (
        <form
          className="space-y-4"
          noValidate
          onSubmit={submit}
          onFocusCapture={() => start({ category: v.category, city: v.city || null })}
        >
          <StepIndicator step={step} copy={w} className={s.label} />

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className={s.label} htmlFor={`${id}-category`}>
                  {f.serviceWanted}
                </label>
                <select
                  id={`${id}-category`}
                  className={s.select}
                  value={v.category}
                  aria-invalid={!!errors.category}
                  onChange={(e) => set("category", e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {t.categoryLabels[c] ?? c}
                    </option>
                  ))}
                  <option value={OTHER}>{OTHER_TEXT[lang].option}</option>
                </select>
                <FieldError id={`${id}-category-err`} message={errors.category} />
                {v.category === OTHER && (
                  <>
                    <input
                      className={`${s.input} mt-2`}
                      type="text"
                      placeholder={OTHER_TEXT[lang].placeholder}
                      aria-label={OTHER_TEXT[lang].label}
                      maxLength={OTHER_MAX_LENGTH}
                      aria-invalid={!!errors.other}
                      value={v.otherService}
                      onChange={(e) => set("otherService", e.target.value)}
                    />
                    <FieldError id={`${id}-other-err`} message={errors.other} />
                  </>
                )}
              </div>
              {isRealEstate && (
                <div>
                  <label className={s.label} htmlFor={`${id}-realestate`}>
                    {isInvestment ? f.investProject : f.reProject}
                  </label>
                  <select
                    id={`${id}-realestate`}
                    className={s.select}
                    value={intentValue}
                    onChange={(e) => set("realEstateIntent", e.target.value)}
                  >
                    {intentOptions.map((r, i) => (
                      <option key={r} value={r}>
                        {(isInvestment ? t.lists.investment : t.lists.realEstate)[i] ?? r}
                      </option>
                    ))}
                  </select>
                  <p className={s.hint}>{isInvestment ? f.investNote : f.reNote}</p>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div>
              <label className={s.label} htmlFor={`${id}-city`}>
                {f.city}
              </label>
              <select
                id={`${id}-city`}
                className={s.select}
                value={v.city}
                aria-invalid={!!errors.city}
                onChange={(e) => set("city", e.target.value)}
              >
                <option value="" disabled>
                  {f.cityPh}
                </option>
                {COVERAGE_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {t.cityLabels[c] ?? c}
                  </option>
                ))}
              </select>
              <FieldError id={`${id}-city-err`} message={errors.city} />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className={s.label} htmlFor={`${id}-need`}>
                  {isRealEstate ? f.projectOpt : f.needOpt}
                </label>
                <textarea
                  id={`${id}-need`}
                  rows={3}
                  maxLength={2000}
                  className={s.input}
                  placeholder={isRealEstate ? f.projectPh : f.needPh}
                  value={v.needDetails}
                  onChange={(e) => set("needDetails", e.target.value)}
                />
              </div>
              <div>
                <label className={s.label} htmlFor={`${id}-name`}>
                  {f.yourName}
                </label>
                <input
                  id={`${id}-name`}
                  maxLength={120}
                  className={s.input}
                  placeholder={f.namePh}
                  autoComplete="name"
                  aria-invalid={!!errors.name}
                  value={v.fullName}
                  onChange={(e) => set("fullName", e.target.value)}
                />
                <FieldError id={`${id}-name-err`} message={errors.name} />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={s.label} htmlFor={`${id}-phone`}>
                    {f.phone}
                  </label>
                  <input
                    id={`${id}-phone`}
                    maxLength={40}
                    className={s.input}
                    placeholder="06…"
                    type="tel"
                    dir="ltr"
                    autoComplete="tel"
                    aria-invalid={!!errors.phone}
                    value={v.phone}
                    onChange={(e) => set("phone", e.target.value)}
                  />
                  <FieldError id={`${id}-phone-err`} message={errors.phone} />
                </div>
                <div>
                  <label className={s.label} htmlFor={`${id}-email`}>
                    {f.email}
                  </label>
                  <input
                    id={`${id}-email`}
                    maxLength={160}
                    className={s.input}
                    placeholder="vous@email.ma"
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    aria-invalid={!!errors.email}
                    value={v.email}
                    onChange={(e) => set("email", e.target.value)}
                  />
                  <FieldError id={`${id}-email-err`} message={errors.email} />
                </div>
              </div>
              <div>
                <label className="flex items-start gap-2 text-sm leading-relaxed">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 shrink-0 accent-[var(--terra)]"
                    checked={consent}
                    aria-invalid={!!errors.consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />
                  <span>{w.consent}</span>
                </label>
                <FieldError id={`${id}-consent-err`} message={errors.consent} />
              </div>
            </div>
          )}

          <div className="flex gap-3">
            {step > 1 && (
              <button
                type="button"
                className={`${backClass} !w-auto shrink-0 !px-7 max-sm:!px-4`}
                onClick={() => {
                  setErrors({});
                  set("step", step - 1);
                }}
              >
                {w.back}
              </button>
            )}
            <button
              type="submit"
              disabled={status === "sending"}
              className={`${s.button} !mt-0 !w-auto min-w-0 flex-1 px-5 max-sm:!px-2 max-sm:!text-base`}
            >
              {step < REQUEST_STEPS
                ? w.next
                : status === "sending"
                  ? f.sending
                  : isRealEstate
                    ? f.submitRE
                    : f.submitClient}
            </button>
          </div>
          {status === "error" && (
            <p role="alert" className={s.error}>
              {w.submitError}
            </p>
          )}
          <p className={s.footnote}>{f.footnote}</p>
        </form>
      )}
    </div>
  );
}
