# NutriAI keyword research and page map

Researched 2026-12-01. Market for metrics: **US, English** (the only market the free source covers). Source of numbers: seodata.dev keyword pages, which state "monthly average for US, from the Google Ads API" (page dates shown per row). Volume and CPC are Google Ads figures; "Competition" is the Google Ads paid-competition index (0 to 1), **not** organic keyword difficulty. No organic difficulty source (Ahrefs, Semrush) was available, so difficulty is a judgement from reading live results (app-store listings and listicles dominate).

## Measured terms (US)

| Keyword | Monthly searches | CPC | Ads competition | Source date |
|---|---|---|---|---|
| calorie counter app | 74,000 | $2.98 | 0.58 | 2026-05-11 |
| calories tracker app | 4,400 | $2.75 | 0.59 | 2026-06-12 |
| calories tracker | 22,200 | $2.57 | 0.51 | 2026-05-17 |
| meal planner | 49,500 | $14.01 | 0.95 | 2026-07-19 |
| ai calorie counter | 1,600 | $3.36 | 0.70 | 2026-06-08 |
| ai meal planner | 1,000 | $3.17 | 0.56 | 2026-05-26 |
| how to create a meal planner | 720 | $2.53 | 0.30 | 2026-05-23 |
| ai workout planner | 590 | $5.86 | 0.71 | 2026-08-24 |
| ai diet planner | 260 | $2.26 | 0.41 | 2026-05-20 |

Reading it: "meal planner" has huge volume but a $14 CPC and 0.95 competition, so it is a long-term head term. The "ai ..." terms are small but cheaper and more specific, so they are the realistic first wins. "calorie counter app" is large with a moderate CPC, but it is dominated by incumbents.

Not measured (no data available, marked unavailable): desi/Pakistani/Indian food terms, PK and IN market volumes, "photo calorie counter", "ai nutrition coach". The seodata page for "calories in roti" could not be fetched. The desi opportunity rests on SERP evidence only: searches such as "pakistani food calorie counter app" return mostly app-store listings (RotiCal, Khana, InsightBite) and a few how-to articles (ProPakistani, TechJuice), with little product-page competition. Verify in Google Keyword Planner (PK/IN) and Search Console after launch.

## Keyword-to-page map

| URL | Primary keyword | Supporting terms | Intent | Rationale |
|---|---|---|---|---|
| / | ai meal planner and calorie tracker | calorie counter app, ai nutrition app, free ai meal planner | Commercial / app discovery | Brand-level page; combines the two biggest measured themes |
| /features | ai nutrition app features | ai meal planner, workout planner | Navigational | Hub linking each feature page |
| /features/ai-calorie-tracker | ai calorie counter | photo calorie counter, calorie counter app, calories tracker app | Commercial | 1,600 US searches, $3.36 CPC; feature is real (photo, barcode, text logging) |
| /features/ai-meal-planner | ai meal planner | ai diet planner, free ai meal planner, meal planner | Commercial | 1,000 searches, $3.17; honest copy: meals come from the AI Coach on request |
| /features/ai-nutrition-coach | ai nutrition coach | ai nutritionist app, ai diet coach | Commercial | No volume data; low SERP competition observed in 2026-11 research |
| /features/ai-workout-planner | ai workout planner | home workout plan no equipment | Commercial | 590 searches, $5.86 CPC |
| /features/desi-food-calorie-tracker | calorie counter for pakistani food | desi calorie tracker, indian food calorie tracker app | Commercial, low competition | Biggest differentiated opening; metrics unavailable |
| /how-it-works | how ai meal planning works | how to create a meal planner | Informational | 720 searches, 0.30 competition; HowTo schema |
| /pricing | free ai meal planner | calorie tracker free | Transactional | Free-plan intent |
| /faq | nutriai faq | is ai calorie counting accurate | Informational | FAQPage schema from visible answers |

Next content (not built): a blog for informational desi-food terms; see docs/SEO.md.
