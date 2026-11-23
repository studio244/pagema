<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Project rules

- Free-month marketing availability is shared in a browser-safe campaign module and displayed by one bilingual counter; maintain it manually rather than inventing registration-driven decrements.

- Structured data for a page is emitted as one JSON-LD `<script>` block using `@graph`
  (see `seoHead` in `src/lib/seo.ts`): the router's head handling collapses multiple
  `application/ld+json` scripts with identical attributes after hydration, which silently
  drops nodes such as `Organization`.
- Landing pages keep their copy in a bilingual `copy.ts` next to the page component and
  their head metadata in a sibling `route.ts`, so French and Arabic twins stay paired and
  hreflang stays correct.
- Public pages share the bilingual FAQ presentation and audience-specific copy in `src/components/faq`; cleaning keeps its existing sector-specific FAQ to avoid duplication.
- Bilingual SEO alternates use `fr-MA`, `ar-MA`, and `x-default` in the shared head helper to match the site's Moroccan audience.
- Partner benefits use a browser-safe example catalogue with intersecting activity/city filters and the shared provider form; log offer clicks with their example ID and retain that ID in the notification source so interest never implies coupon activation.
- The router-derived sitemap adds bilingual agency profiles from paginated anonymous published-only reads; source failures return 503 rather than example substitutes or partial XML.
- Keep Bun registry concurrency limited in bunfig.toml to reduce shared-cache throttling without changing dependency versions or supply-chain safeguards.
- Agency profiles reuse /services/$slug; detailed offerings use relational links and coverage cities for compatibility, preserving existing category values.
- Directory management uses authenticated server functions plus admin-only RLS; public requests stay pending until manual qualification, with database-locked selections capped at three and no credit or subscription operations.
- Client journey analytics go through `trackFunnel` (src/lib/funnel-tracking.ts) into the insert-only `funnel_events` table plus dataLayer, with no personal data; client request forms share the 3-step wizard in src/components/request and record consent with a timestamp.
- Provider accounts use a separate single-agency membership with a fixed provider role; server functions and RLS scope requests to that agency, while a locked status RPC validates transitions without changing shared request qualification or credits.

- GTM measurement uses named object events through a browser-safe helper; tracked categories and cities are catalogue values only, and unsuccessful lead reasons are controlled codes rather than free text.
