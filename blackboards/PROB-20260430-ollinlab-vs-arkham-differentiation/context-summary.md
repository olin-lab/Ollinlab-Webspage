# Context Summary: Ollinlab vs Arkham Differentiation

## Files Investigated

### Ollinlab (Our Product)
- `PRODUCT.md` — Product purpose, target users, brand personality
- `DESIGN.md` — Design system, visual identity, creative north star
- `src/components/sections/hero-section.tsx` — Hero messaging
- `src/components/sections/about-section.tsx` — Team disciplines/credentials
- `src/components/sections/use-cases-section.tsx` — Core demo: document-to-structured-data animation
- `src/components/sections/contact-section.tsx` — CTA: "diagnosis, not a quote"
- `src/components/sections/pricing-section.tsx` — Custom pricing, no tiers
- `src/app/receipt-analyzer/page.tsx` — Free receipt analyzer tool (lead gen)
- `backend/services/gemini_agent.py` — Gemini API integration, session-based processing
- `backend/pipelines/receipt_pipeline.py` — Document validation + extraction pipeline
- `src/app/page.tsx` — Page structure: Hero > About > UseCases > Contact

### Arkham (Competitor) — from https://www.arkham.tech/
- Fetched and analyzed via WebFetch

## Key Findings

### Ollinlab — What It Is
- **Consulting firm** that builds deterministic, rule-based AI systems
- **Target**: C-suite executives and ops managers at **mid-size Mexican companies**
- **Core capability**: Document parsing → structured data (invoices, contracts, due diligence)
- **Technical stack**: Next.js frontend, Python/FastAPI backend, Google Gemini Vision API
- **Differentiator in messaging**: "Deterministic AI systems, built by mathematicians" — no hallucinations, auditable results
- **Team identity**: Applied mathematicians with finance/risk background
- **GTM**: Free diagnosis, WhatsApp contact, Gmail address — very accessible, low-friction
- **Free tool**: Receipt analyzer as lead generation
- **Brand voice**: Precise, authoritative, engineered — anti-SaaS-fluff

### Arkham — What It Is
- **Data & AI Platform** (product, not consulting)
- **Target**: Mid-market to enterprise — complex data sprawl companies
- **Core product**: Data lakehouse + ML Hub + AI Agents Engine + BI layer
- **Features**: Connectors, Pipeline Builder, Data Catalog, Forecasting, Anomaly Detection, TARS AI Copilot
- **Compliance**: GDPR, SOC 2, ISO 27001
- **Case studies**: Circle K, Kimberly-Clark, Editorial Televisa, Grupo Ollamani
- **GTM**: High-touch sales, "Book a demo", no pricing transparency
- **Industries**: Infrastructure, Retail, CPG, Credit, Insurance, Manufacturing, Private Equity
- **Positioning**: Enterprise-grade platform that unifies fragmented data

### Critical Differences Observed
| Dimension | Ollinlab | Arkham |
|-----------|----------|--------|
| Model | Consulting/custom-build | Platform/product |
| Target size | SMB/mid-size | Mid-market/enterprise |
| Scope | Document AI + automation | Full data stack + AI |
| Entry point | Free diagnosis / WhatsApp | Book a demo |
| Pricing | Custom | Hidden (enterprise) |
| Trust signal | "Built by mathematicians" | SOC 2 / ISO 27001 / logos |
| Geography | Mexico-focused | Mexico + LatAm |
| Complexity | Narrow, deep | Broad, horizontal |

## Open Questions for Discussion
1. Is the consulting model a strength or weakness vs. a platform?
2. What can Ollinlab sell that Arkham can't/won't serve?
3. How should Ollinlab position price accessibility?
4. Is the "deterministic AI" messaging compelling vs. Arkham's "AI platform"?
5. Should Ollinlab productize any of its capabilities?
6. What's the ideal customer that would choose Ollinlab over Arkham?

## WARNING TO ALL AGENTS

This context-summary is a STARTING POINT, not complete context.
You MUST independently explore using grep/glob to find:
- Code that implements the actual AI pipelines and business logic
- How the backend processes documents (prompts, schemas, validation)
- What the frontend communicates about capabilities
- Files in src/ and backend/ that relate to competitive positioning
- Any pricing, packaging, or GTM artifacts

DO NOT limit your investigation to these files.
