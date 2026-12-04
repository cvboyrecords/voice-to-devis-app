# Voice to Devis — European SaaS for Voice-to-Quote, Payment Milestones & Stripe Auditability

> **Production Live App:** [https://devis.cvboyrecords.com](https://devis.cvboyrecords.com)  
> **Organization / Studio:** [CV Boy Records Productions](https://github.com/cvboyrecords)  
> **Author:** Florivindo Semedo Monteiro

**Voice to Devis** is a multilingual (**PT / FR / EN**) European B2B SaaS platform designed for service providers, agencies, freelancers, and SMEs to transform spoken or written client briefs into structured quotes, split payment milestones, shareable approval links, and auditable payment workflows aligned with European GDPR / RGPD standards.

## 1. Executive Summary & Value Proposition

Traditional quoting workflows suffer from slow manual entry, unclear payment schedules, and fragmented client approvals. **Voice to Devis** compresses the quote-to-cash lifecycle into a single auditable flow:

* **Voice & Text Capture:** Dictate client requirements directly in the browser (`Web Speech API` in `pt-PT`, `fr-FR`, `en-US`) with resilient error handling and seamless manual text fallback.
* **Real-Time Financial Structuring:** Live calculation of line-item subtotals, multi-currency totals (`EUR`, `USD`, `CVE`), and automated payment milestone splits (`50% / 50%` or `30% / 40% / 30%`) with real-time balance verification.
* **Shareable Quote Links (`?devis=CODE`):** Instant deep-link sharing that highlights and scrolls directly to the target quote for client review and status progression (`RASCUNHO` -> `ENVIADO` -> `APROVADO`).
* **European Compliance & Audit Trail:** Explicit GDPR / RGPD consent capture at account registration and quote creation, paired with a real-time event and webhook audit log (`CONTA_CRIADA`, `ORCAMENTO_CRIADO`, status transitions, and payment events).

## 2. System Architecture

The platform is engineered with a decoupled cloud frontend and a self-hosted European backend infrastructure:

* **Frontend App (Vercel):** Next.js UI at `https://devis.cvboyrecords.com` supporting `PT`, `FR`, and `EN`, live item/milestone calculations, voice dictation with text fallback, and `?devis=CODE` deep-linking.
* **Backend API (VPS):** Django + Django REST Framework handling authentication, clients, quotes, milestones, audit logs, and Stripe webhook flows.
* **Database & Payments:** PostgreSQL for relational data and Stripe for checkout and payment tracking.

### Repository Topology
* **Frontend (`voice-to-devis-app` - Public):** Next.js (App Router), React, TypeScript, Tailwind CSS, deployed on Vercel at `devis.cvboyrecords.com`.
* **Backend (`voice-to-devis-api` - Private):** Django, Django REST Framework, PostgreSQL, and Stripe webhook processing.

## 3. Core Features Implemented

* **Authentication & Accounts:** Account registration and login with token persistence, live API health indicator, and GDPR/RGPD consent validation.
* **Quick Client Onboarding:** Inline rapid client creation (`+ New Quick Client`) with guided empty-state onboarding and automatic selection in the quote builder.
* **Voice & Text Quote Builder:** Multilingual speech-to-text dictation (`PT`, `FR`, `EN`) with granular browser permission/device fallback diagnostics and manual editing.
* **Dynamic Line Items & Milestones:** Real-time decimal calculation (supporting comma and dot notation), item/milestone removal, `50/50` and `30/40/30` presets, and milestone-to-total delta validation.
* **Lifecycle & Deep-Link Sharing:** One-click status updates (`Mark Sent`, `Approve`), Stripe checkout link integration when available, and shareable `?devis=<CODE>` URLs.
* **Multilingual Audit Journal:** Live chronological audit stream translating backend event codes (`CONTA_CRIADA`, `ORCAMENTO_CRIADO`, etc.) into the active UI language.
* **Legal & Privacy Pages:** Dedicated `/privacidade` and `/termos` routes integrated into the application footer.

## 4. Tech Stack

* **Frontend:** Next.js, React, TypeScript, Tailwind CSS
* **Backend & Persistence:** Django, Django REST Framework, PostgreSQL
* **Payments & Automation:** Stripe Checkout & Webhooks
* **Deployment & DevOps:** Vercel (Frontend CI/CD), Linux VPS with Docker & Reverse Proxy (Backend API)

## 5. Local Development Setup

```bash
git clone [https://github.com/cvboyrecords/voice-to-devis-app.git](https://github.com/cvboyrecords/voice-to-devis-app.git)
cd voice-to-devis-app
cp .env.example .env.local
npm install
npm run dev


6. Roadmap & Next Engineering Milestones
Interactive Milestone Payment View: Expose individual payment milestones directly inside each quote card with per-milestone Stripe Checkout triggers and real-time Total Paid / Balance Due updates via Stripe webhooks.

Client-Side Quote Portal Mode: Dedicated read-only external view when opening ?devis=<CODE> without an active operator session.

PDF Quote Export & Automated Email Dispatch: Server-side PDF generation and automated email/WhatsApp delivery upon quote approval.

Contact & Author
Florivindo Semedo Monteiro — Senior AI Automation Engineer & Full-Stack Product Builder

GitHub: github.com/cvboyrecords

Website: cvboyrecords.com / digitaliza.cvboyrecords.com

Email: cvboypro@gmail.com

