# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-20 · Maker chose build: Make `next build` and tsc pass so the version can be deployed. The tree ships lib/shipsite-funnel.d.ts but not lib/shipsite-funnel.js; components/SiteEvents.tsx — why: The build failed before any page was compiled: a platform-owned file (lib/shipsite-funnel.js) is absent from the tree while the platform's own event kit imports it. Both the engineer and the repair agent reported it as platform-owned and un (from run_0525c19a-2c0)

## Open issues
- 2026-12-20 · QA's "numbers not on cited source" finding on the tax-bracket rows: the figures are the 税率表一 attached (as 附表) to the cited 个人所得税法 page, whose text fetch omits tables; no text page states them. — why: Repeated findings here are a fetch artifact, not a wrong citation; don't re-research it. (from run_da0ab3ea-af6)

## Lessons
- 2026-12-20 · The build can fail before any page compiles because lib/shipsite-funnel.js is missing while the platform's own kit imports it; that is a platform defect fixed by having the build step emit the file, never by re-planning  — why: Run run_0525c19a-2c0 used all engineer rounds on this one missing file; both agents confirmed the rest was fixed and only the platform-owned file blocked the build. (from run_0525c19a-2c0)
- 2026-12-20 · 首页首屏渲染只许一次，先用 self_check_draft 排掉渐变下拉箭头、缺出错时刻、长句不换行，再正式渲染；渲染测得的问题若无法重画，写进设计文档的控件节。 — why: 本轮首屏渲染因渐变下拉与缺出错态被判不合格，渲染次数用尽，只能交给工程师按文档修正。 (from run_7bfe7a50-629-design)
