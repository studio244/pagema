# Quick wins batches 3–4 handoff

## Commits and migrations

- Batch 3 commit: `2dbf9aa` — bilingual provider accounts and agency-isolated follow-up.
- Batch 3 migration: `0004_provider_accounts_and_lead_workflow.sql`.
- Batch 4: separate commit; no additional migration.
- Earlier draft migrations: `0001_agency_directory_management.sql`, `0002_funnel_events_and_request_consent.sql`, `0003_agency_request_source_and_contact_channel.sql`.

Nothing was published. Accepting the draft applies its recorded structure changes to the app automatically; this draft’s data does not move into the app.

## Verified

- Email/password sign-in using isolated test accounts; French/Arabic at 390 and 1366 px.
- Client request saved through the public form, visible in its provider’s inbox, contacted, and qualified through the UI.
- Another request closed with a required controlled reason; status rules tested.
- Both request sources covered; other-agency reads/actions, direct status writes and self-reassignment refused.
- Admin linked an existing account to an agency through `/gestion-annuaire`.
- Sign-out clears protected data and blocks private-page access.
- Saved request still shows success when the email notification fails deliberately; no real email sent.
- All 4 pro events and 9 funnel events reach dataLayer without gtag; inserts read back from Supabase. No contact data/free-text reasons in analytics.
- Canonical, title, description, H1 and FR/ar hreflang on 8 requested pages; filtered directory canonical, annuaire noindex and published-agency sitemap pairs.
- `/wp-content/*` returns 410 in draft; live `http://page.ma/` already returns 301 to HTTPS.
- Existing partner-benefit links open in both languages. No separate Business Club route exists; none was added.
- French guide: 340 words; Arabic guide: 310 words. No invented providers or new city pages.
- Screenshots and per-file captions: `docs/screenshots/quick-wins/README.md`.

## Not verified / unavailable

- Hosted signup/email configuration and delivery of confirmation or notification emails. Draft settings show email auth already enabled and auto-confirm enabled; configuration was not changed. The email-enable tool was unavailable, so hosted email readiness is not claimed.
- Real phone calls, email-client delivery and WhatsApp delivery; actions were exercised without contacting real customers.
- A real credit balance: no ledger exists, so the screen says “Bientôt disponible” / “متاح قريباً”. No balance table or debit logic added.
- Native-speaker Arabic review, production SEO ranking and GTM downstream tag reporting.
- Previous central-admin edit/qualification/email transmission workflows are outside these tests; only account linking was exercised.

## Owner steps after accepting and publishing

1. Confirm email/password authentication is enabled in the app’s hosted Auth settings, with `https://page.ma/pro/connexion` and `https://page.ma/ar/pro/connexion` allowed as confirmation destinations. Keep the desired confirmation policy; do not silently enable auto-confirm.
2. Have the owner/admin sign in and explicitly grant that auth user the existing `admin` role in `user_roles` through trusted administration. No real account was automatically made an admin.
3. Providers create an account at `/pro/connexion` or `/ar/pro/connexion` and confirm their email if required.
4. In `/gestion-annuaire`, select the real agency, enter the provider’s existing account email and optional display name, then select “Rattacher à l’agence”. Each account links to one agency.
5. Test one real request and notification. For centrally qualified requests, select recipients and explicitly send them; no automatic allocation/debit exists.
6. Check the named events in GTM Preview and configure the intended reporting tags. Submit/rescan the updated sitemap in Search Console after publication.

Draft example rows and test accounts never transfer to the app. No sender email or credentials are committed.
