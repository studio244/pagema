import { supabase } from "@/integrations/supabase/client";

export type FunnelEvent =
  | "view_service"
  | "start_request"
  | "step_complete"
  | "submit_request"
  | "view_provider"
  | "contact_lead"
  | "contact_provider"
  | "view_credit_balance"
  | "track_lead_status";

/** Only non-personal context: never pass names, phones or emails. */
export type FunnelContext = { lang?: "fr" | "ar"; step?: number; category?: string | null; city?: string | null; channel?: "phone" | "website" | "whatsapp" | "email"; from?: string; to?: string; reason?: "unreachable" | "out_of_scope" | "declined" | "other" };

const SESSION_KEY = "pagema-funnel-session";

function storage(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function sessionId(): string {
  const store = storage();
  const existing = store?.getItem(SESSION_KEY);
  if (existing) return existing;
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  store?.setItem(SESSION_KEY, id);
  return id;
}

/**
 * Logs one step of the client journey to the funnel_events table and mirrors it to
 * Google Tag Manager (dataLayer) / gtag. Never throws: tracking must not break the page.
 */
export function trackFunnel(event: FunnelEvent, ctx: FunnelContext = {}) {
  try {
    const path = window.location.pathname.slice(0, 300);
    const lang = ctx.lang ?? (path === "/ar" || path.startsWith("/ar/") ? "ar" : "fr");
    const props = {
      lang,
      path,
      step: ctx.step ?? null,
      category: ctx.category?.slice(0, 120) ?? null,
      city: ctx.city?.slice(0, 80) ?? null,
      channel: ctx.channel ?? null,
      from_status: ctx.from ?? null,
      to_status: ctx.to ?? null,
      reason: ctx.reason ?? null,
    };
    window.gtag?.("event", event, props);
    void (supabase as any)
      .from("funnel_events")
      .insert({ event, session_id: sessionId(), ...props })
      .then(({ error }: { error: { message: string } | null }) => {
        if (error) console.warn("funnel tracking failed", error.message);
      });
  } catch (error) {
    console.warn("funnel tracking failed", error);
  }
}
