# Website lead webhook

QA verification uses `QA TEST — DO NOT CONTACT` and a reserved 555 number so the CRM record is easy to identify and exclude from outreach.

All website lead forms use the same server-only `GHL_TRUCKING_WEBHOOK_URL` secret in Sites and Railway. The browser posts to Vantins API routes; the webhook URL is never exposed to visitors. Payment checkout uses Stripe's separate payment and webhook flow.

Meta Pixel `2204816953459206` is loaded globally from the root layout. Every page sends `PageView`; each lead form sends `Lead` only after its server endpoint receives a successful response. GA4 remains active with measurement ID `G-8E0Z9TD179`.

| Form | Page | `form_source` |
| --- | --- | --- |
| Trucking call request | `/trucking/registro` | `trucking_call_request` |
| Commercial truck quote | `/get-quote` | `get_quote_truck` |
| Health quote | `/get-quote` | `get_quote_health` |
| Life quote | `/get-quote` | `get_quote_life` |
| Truck Services consultation | `/truck-services` | `truck_services_consultation` |
| Meta truck application | `/application` | `meta_truck_application` |

## Destinations and server payloads

| Page/form | Browser endpoint | Server destination | Main payload fields |
| --- | --- | --- | --- |
| `/get-quote` — truck | `POST /api/leads` | `GHL_TRUCKING_WEBHOOK_URL` → `services.leadconnectorhq.com/hooks/...` | name, phone, email, state, company, operation type, fleet size, coverages, contact preferences, UTM |
| `/get-quote` — health | `POST /api/leads` | Same shared LeadConnector webhook | name, phone, email, state, household size, contact preferences, UTM |
| `/get-quote` — life | `POST /api/leads` | Same shared LeadConnector webhook | name, phone, email, state, desired coverage, contact preferences, UTM |
| `/trucking/registro` | `POST /api/trucking/registro` | Same shared LeadConnector webhook, with trucking-specific normalization | name, phone, state, stage, coverages, truck range, UTM |
| `/truck-services` | `POST /api/leads` | Same shared LeadConnector webhook | name, phone, email, state, company/USDOT/MC, vehicles, service, preferred date, UTM |
| `/application` | `POST /api/leads` | Same shared LeadConnector webhook | name, phone, email, state, coverage interest, optional SMS consent, UTM |

Every payload includes `source`, `page_source`, `origin_page`, `form_source`, `form_type`, `submitted_at`, and `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `utm_segment`. The API sets page and form origin from its own allowlist, so a visitor cannot relabel one form as another page. It also sends name, phone, email when collected, state, form-specific answers, request-only contact consent, and `marketing_sms_consent: false`. The trucking landing retains its existing webhook payload fields.

In HighLevel, map `form_source` and `page_source` to custom fields, then branch the inbound webhook workflow by `form_source` for the appropriate commercial pipeline, opportunity owner, call task, and internal notice. Map each form-specific field as needed. A successful webhook response means the Vantins server delivered the payload; inspect the contact and opportunity in HighLevel to confirm the workflow actions and field mapping.

The production Site currently has `GHL_TRUCKING_WEBHOOK_URL` configured as a secret. The application never returns or exposes the URL; it validates that the destination is an HTTPS LeadConnector `/hooks/` endpoint before sending.

Test submissions should use a clearly named QA lead and a reserved 555 number. Do not enroll these contacts in promotional SMS without separate consent.

The `/application` landing is designed for Meta traffic. It sends `full_name`, `phone`, `email`, `state`, and `coverage_interest` (Liability, Motor Truck Cargo, Physical Damage, Trailer Interchange, Reefer Breakdown, or Not sure), along with campaign UTM values. The required checkbox authorizes contact for the submitted request; the separate optional `marketing_sms_consent` field is only true when the visitor explicitly opts in to promotional text messages.
