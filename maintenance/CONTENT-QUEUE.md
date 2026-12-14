# Editorial queue

Updated December 14, 2026. Dates are proposed review weeks, not automatic publication dates.
Last successful analytics reads: December 7; December 14 unavailable. Reassess seasonal relevance and customer
planning needs alongside the available performance evidence. Reassess at every run.

| Review week | Contribution | Purpose and evidence needed | State |
|---|---|---|---|
| Nov 3 | Thanksgiving & Friendsgiving table and chair rentals in DFW | Distinct seasonal dinner intent; current rental prices and seating assumptions checked against site/source | Draft prepared; owner approval required |
| Nov 9 | Delivery vs. setup: what to confirm before renting | Clarify carrying/placement/return questions; resolve FAQ wording against owner-approved fulfillment terms | Draft prepared with FAQ/schema correction; owner approval required |
| Nov 16 | Small office holiday party rental checklist | Buffet vs. dining counts, venue access and schedule; link corporate service page without repeating it | Draft ready; hypothetical lunch shifts clearly labeled |
| Nov 23 | Refresh venue-access checklist if there are verified gaps | Confirm current delivery terms and avoid duplicating the delivery guide | Completed as a refresh within the delivery guide |
| Nov 30 | Indoor birthday party seating at home | Combine household seating and rentals; room layout checklist; avoid duplicating general seating guide | Proposed; merge into existing guide if insufficient new value |
| Dec 7 | Rental quote checklist for a New Year's gathering | Date/return period, guest counts, serving space, sound and availability; no assumed holiday hours | Proposed |

## Existing content to preserve

- /blog/party-rental-prices-dfw/
- /blog/graduation-party-rentals-dfw/
- /blog/seating-guide/
- /blog/backyard-quinceanera-dfw/
- /blog/backyard-cookout-checklist/

## Pending independent work

PR #23: Mesquite metadata proposal; awaiting review. Keep separate from this batch.

## Release log

No public release from this workflow yet. On approval, record the exact commit, public
deployment ID, article URLs, actual publication date, tests and measurement window here.
Do not put private account analytics, customer details or secrets in this repository.

## November 9 review

Main and production remain at 23bad35; PR #32 is pending, PR #23 untouched.
Two unpublished articles now await approval in PR #32. Delivery/setup guide is
based on an observed FAQ/quote ambiguity, not measured search demand. The FAQ
answer and its structured data now match the existing optional-setup quote terms.
Windsor read retried: account-limit blocker persists; no performance figures used.
Competitor-watch lookup returned no readable latest result; no competitor claims added.
Validation: full build passed (53 HTML pages, 45 JSON-LD blocks, 45 sitemap targets),
including quote/form and preview tracking-isolation regression checks. Editorial
generation is repeatable. Desktop/390px mobile preview reviewed. Live homepage,
quote, blog, robots and sitemap returned HTTP 200. No customer forms submitted.

## November 16 review

Three drafts await release approval. Current production uses delivery-only fulfillment from PR #33. Both earlier guides now reflect it and the current FAQ comes from main. The office guide covers staggered lunches and existing furniture. Analytics access restored. Hold additional drafts until space opens. PRs #23 and #34 remain independent.

## November 23 review

Main remains 21cc20f and production deploy 6af3485f920f862b7cd45145 is ready. Three drafts remain pending in PR #32. Expanded the delivery guide with an actionable entrance/access/placement/collection checklist and an office-guide link. Current quote wording and source prices reviewed. Search Console and GA4 reads succeeded for October 23 through November 19. Private metrics are excluded from this repository. Competitor watch completed but exposed no latest result, so no competitor claims were added.

The owner is considering a rental minimum in a separate conversation. A final minimum amount and calculation rule are still needed before changing prices, forms or article claims. Review seasonal relevance again if Thanksgiving publication is delayed.

Full build passed with 54 pages, 46 JSON-LD blocks, 93 FAQ answers and 46 sitemap targets. Quote/form and preview tracking-isolation tests passed. Editorial generation is repeatable. Live homepage, quote, blog, robots and sitemap responded HTTP 200.

Visual review found shared-header logo/navigation overlap at 1040px. The build now uses the existing expandable menu through 1200px. No menu links or business policies changed.
Desktop and 390px mobile layouts reviewed; the 1040px expandable menu opens and its quote link works. Full build and regression checks passed again after the navigation correction. No lead form submitted.

## November 30 review

Reconciled pending PR #32 with current main da53143 (live tent pricing/setup release). Production deploy observed: 6b04c5ae407e7ac433e276b7. No HQ changes. Three unpublished drafts remain; Thanksgiving has passed, so that guide is evergreen reference content for a future season, not an urgent 2026 promotion. Office holiday content is the seasonal priority.

Read the successful November 29 keyword handoff and used only Rays findings. Verified its Waxahachie contradiction directly: the page advertised tents while saying “no tents.” Corrected the existing paragraph instead of creating another city page. Expanded the delivery guide with tent-versus-furniture setup, layout, site-access and venue-approval questions. Business claims follow current pricing.json and live quote terms. Competitor research informed questions only; no competitor price or capacity is asserted as Rays policy.

Search Console query/page reads succeeded for October 30–November 26 and October 2–29, equal complete 28-day periods. GA4 landing-page read succeeded. Demand samples for tent/city combinations are small; no causal ranking or lead claims. Private analytics remain outside the repository. Competitor watch had no readable latest result; the Sunday report supplied reusable competitor context. Qualified bookings were not verified from landing-page sessions.

Publication still requires Ray's approval of the new source version. Preserve PR #23 and PR #34 independently. No new subscription or business-policy change.

## December 7 review

Main da53143 and production deploy 6b04c5ae407e7ac433e276b7 unchanged. PR #32 remains pending with three drafts. PR #37 is independent HQ work; do not incorporate it. PRs #23 and #34 remain separate.

The December 6 keyword handoff was accessible but truncated before detailed Rays analysis. Its Irving recommendation was checked with fresh scoped Search Console data for November 6–December 3 versus October 9–November 5. Corporate-event searches appear, but small samples do not support causal ranking conclusions. The scoped GA4 landing-page/event query returned no rows; the handoff's Irving conversion claim is not independently verified. Do not interpret that as zero inquiries. Competitor watch has no readable latest result; a bounded first-party FAQ review supplied planning questions only.

Refreshed the office holiday guide with a quantity/access/approval checklist, clearly separating an equipment estimate from final booking confirmation. Added relevant Irving and delivery-guide links. No new article, business policy, procurement promise or invented customer experience. The December New Year's proposal stays deferred while three drafts await approval. Thanksgiving remains future-season reference material.

Private analytics and customer records are excluded. Publication requires approval of this new version. No subscriptions purchased.

Full build passed: 58 pages, 50 JSON-LD blocks, 94 FAQ answers and 50 sitemap targets. Form recovery, tent quotes, pricing, phone, links and preview tracking isolation passed. Editorial generation is repeatable. No live forms submitted.

## December 14 review — validation blocked

Main advanced to efd91f0 with tent images and sidewall preferences; marketing production deploy 6b1e2bff42d0e184c09edb21 is ready. PR #32 still contains three unpublished guides. PRs #23, #34 and #37 remain independent.

Refreshed the existing delivery guide with a sidewall request checklist: preference versus confirmed configuration, coverage and entrance details, illustrative images versus included equipment, and itemized quote questions. No new draft, sidewall price, availability promise or business policy. Evidence: current /tent-rentals/ and /quote/; first-party customer FAQ at https://www.yazminspartyrentals.com/items/tent_window_sidewalls/ supports the coverage-question intent, not Rays prices or capabilities. Existing competitor watch December 13 findings reused; no repeated price comparison added.

December 13 keyword handoff was accessible but truncated during Rays findings; tent inquiry opportunity is a hypothesis, not measured uplift. Windsor connector/field reads did not return usable results; analytics unavailable. The intended comparison is November 13–December 10 versus October 16–November 12. No metrics or customer records added.

A fresh clone and attempted main integration exposed a netlify.toml merge conflict. The workspace then went offline with HTTP 502; the attempted merge remained local and was not pushed. This content-only checkpoint preserves the remote branch without claiming it incorporates current main. Before release: reconcile current main including sidewall regression checks, run the full build and regression suite, inspect desktop/mobile and verify current preview indexing/tracking isolation. Prior December 7 test results do not validate this version. Live homepage, quote, tent and blog text were retrieved; sitemap could not be retrieved through the web tool. No lead forms submitted, production changes or purchases. HOLD release pending integration and validation.
