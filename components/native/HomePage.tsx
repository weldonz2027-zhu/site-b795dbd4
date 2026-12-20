"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { HeroTool, ToolFrame, Fields, Field, PrimaryAction, Section, Faq, inline } from "../Layout";
import { SiteChrome } from "../site/SiteChrome";
import { BackToTool, CopySection, CopyTable, Prose } from "../site/ContentParts";
import { computeTax, BRACKETS, type TaxInputs, type TaxResult } from "../../lib/salary-tax";
import { uiStringsFor, formatMessage, type UiStrings } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

const ORDER = ["monthly-salary", "monthly-insurance", "monthly-deduction", "month-index", "other-deduction"] as const;
const SAMPLE: Record<string, string> = { "monthly-salary": "12000", "monthly-insurance": "2000", "monthly-deduction": "1500", "month-index": "11", "other-deduction": "0" };

const money = (n: number) => n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type Parsed = { ok: true; input: TaxInputs } | { ok: false };
function parse(raw: Record<string, string>): Parsed {
  const num = (k: string) => {
    const v = (raw[k] ?? "").replace(/[,，\s]/g, "");
    if (v === "" || !/^-?\d+(\.\d+)?$/.test(v)) return NaN;
    return Number(v);
  };
  const salary = num("monthly-salary"), insurance = num("monthly-insurance"), deduction = num("monthly-deduction"), other = num("other-deduction");
  const month = Number(raw["month-index"]);
  const values = [salary, insurance, deduction, other];
  if (!Number.isInteger(month) || month < 1 || month > 12) return { ok: false };
  if (values.some((v) => !Number.isFinite(v) || v < 0)) return { ok: false };
  return { ok: true, input: { salary, insurance, deduction, other, month } };
}

function readHash(): Record<string, string> | null {
  const h = typeof window === "undefined" ? "" : window.location.hash.replace(/^#/, "");
  if (!h.startsWith("s=")) return null;
  const out: Record<string, string> = {};
  for (const pair of h.split("&")) {
    const [k, v] = pair.split("=");
    if (k && v !== undefined && !Number.isNaN(Number(decodeURIComponent(v)))) out[k] = decodeURIComponent(v);
  }
  const map: Record<string, string> = { s: "monthly-salary", i: "monthly-insurance", d: "monthly-deduction", o: "other-deduction", m: "month-index" };
  const full: Record<string, string> = {};
  for (const k of ORDER) if (out[Object.keys(map).find((key) => map[key] === k)!] !== undefined) full[k] = out[Object.keys(map).find((key) => map[key] === k)!];
  return Object.keys(full).length === 5 ? full : null;
}

function stepChart(result: TaxResult, ui: UiStrings) {
  const max = Math.max(...result.rows.map((r) => r.monthTax), 1);
  return (
    <div className="ss-steps-12" role="img" aria-label={formatMessage(ui.jumpNote, { month: 0, rate: "" }).replace(/第 0 个月起按 ?/, "") || ui.detailTitle}>
      {result.rows.map((r) => {
        const jumped = r.month > 1 && r.bracket !== result.rows[r.month - 2].bracket;
        return <div key={r.month} className="ss-step" data-month={r.month}><span className="ss-step-bar" style={{ height: `${8 + (r.monthTax / max) * 72}px` }} data-bracket={r.bracket} /><span className="ss-step-num">{r.month}</span></div>;
      })}
    </div>
  );
}

function Result({ result, input, ui, language, onExport, onCopy, copyState }: { result: TaxResult; input: TaxInputs; ui: UiStrings; language: string; onExport: () => void; onCopy: () => void; copyState: "idle" | "copied" | "failed" }) {
  const cur = result.rows[result.rows.length - 1];
  const month = cur.month;
  const full = computeTax({ ...input, month: 12 });
  const jumpRow = full.rows.find((r) => r.bracket > 0);
  const jumpMonth = jumpRow ? jumpRow.month : 0;
  const annualTax = full.rows[11].cumulativeTax;
  const annualTakeHome = 12 * (input.salary - input.insurance) - annualTax;
  const rate = BRACKETS[cur.bracket].label;
  return (
    <div className="ss-result" data-state="success" data-tool-output="" tabIndex={-1}>
      <p className="ss-result-title">{ui.resultTitle}</p>
      <p className="ss-take-home"><span className="ss-figure">{money(cur.takeHome)}</span><span className="ss-unit">{ui.salaryUnit}</span></p>
      <dl className="ss-figures">
        <div><dt>{ui.monthTax}</dt><dd>{money(cur.monthTax)}</dd></div>
        <div><dt>{ui.cumulativeTax}</dt><dd>{money(cur.cumulativeTax)}</dd></div>
        <div><dt>{ui.annualTakeHome}</dt><dd>{money(annualTakeHome)}</dd></div>
        <div><dt>{ui.annualTax}</dt><dd>{money(annualTax)}</dd></div>
        <div><dt>{ui.taxableLabel}</dt><dd>{money(result.taxable)}</dd></div>
      </dl>
      <p className="ss-bracket">{cur.monthTax === 0 ? ui.zeroTax : formatMessage(ui.bracketNote, { rate })}</p>
      {jumpMonth === 0 ? <p className="ss-jump">{ui.noJumpNote}</p> : null}
      {jumpMonth > 1 && jumpMonth <= month ? <p className="ss-jump">{formatMessage(ui.jumpNote, { month: jumpMonth, rate: BRACKETS[full.rows[jumpMonth - 1].bracket].label })}</p> : null}
      {stepChart(full, ui)}
      <div className="ss-result-actions">
        <button type="button" className="ss-link-button" data-shipsite-export="csv" onClick={onExport}>{ui.exportDetail}</button>
        <button type="button" className="ss-link-button" onClick={onCopy}>{copyState === "copied" ? ui.copied : copyState === "failed" ? ui.copyFailed : ui.copyLink}</button>
      </div>
      <h3 className="ss-detail-title">{ui.detailTitle}</h3>
      <div className="ss-scroll ss-detail-frame">
        <table className="ss-table ss-detail">
          <thead><tr><th scope="col">{ui.colMonth}</th><th scope="col">{ui.colCumTaxable}</th><th scope="col">{ui.colMonthTax}</th><th scope="col">{ui.colCumTax}</th><th scope="col">{ui.colTakeHome}</th></tr></thead>
          <tbody>{full.rows.map((r) => (
            <tr key={r.month} data-current={r.month === month ? "" : undefined}>
              <th scope="row">{formatMessage(ui.monthShort, { n: r.month })}{r.month === month ? <span className="ss-tag">{ui.currentMonth}</span> : null}</th>
              <td>{money(r.cumulativeTaxable)}</td><td>{money(r.monthTax)}</td><td>{money(r.cumulativeTax)}</td><td>{money(r.takeHome)}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  );
}

function HomePageInner({ content, config, route }: NativeRouteProps) {
  const language = (route as { language?: string } | undefined)?.language || "zh-CN";
  const ui = uiStringsFor(language);
  const [raw, setRaw] = useState<Record<string, string>>(SAMPLE);
  const [state, setState] = useState<"idle" | "working" | "result" | "error">("idle");
  const [result, setResult] = useState<TaxResult | null>(null);
  const [inputs, setInputs] = useState<TaxInputs>(null as unknown as TaxInputs);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [exported, setExported] = useState(false);
  const [restored, setRestored] = useState(false);
  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fromHash = readHash();
    if (fromHash) { setRaw(fromHash); }
    setRestored(true);
  }, []);

  const ready = useMemo(() => parse(raw).ok, [raw]);

  const run = () => {
    const p = parse(raw);
    if (!p.ok) { setState("error"); setResult(null); return; }
    // Two commits, so the page's event record sees the tool working (task_start) before its result.
    setInputs(p.input); setState("working");
    window.setTimeout(() => { const r = computeTax(p.input); setResult({ ...r, rows: r.rows.slice(0, p.input.month) }); setState("result"); }, 60);
    setExported(false);
    window.setTimeout(() => resultRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 30);
  };

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setRaw((prev) => ({ ...prev, [k]: e.target.value }));
    if (state === "error" && parse({ ...raw, [k]: e.target.value }).ok) setState("idle");
  };

  const shareUrl = () => {
    const p = parse(raw);
    if (!p.ok) return "";
    const { salary, insurance, deduction, other, month } = p.input;
    const h = `s=${salary}&i=${insurance}&d=${deduction}&o=${other}&m=${month}`;
    return `${window.location.origin}${window.location.pathname}#${h}`;
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      window.history.replaceState(null, "", shareUrl().slice(shareUrl().indexOf("#")));
      setCopyState("copied");
    } catch { setCopyState("failed"); }
  };

  const exportCsv = () => {
    const p = parse(raw);
    if (!p.ok || !result) return;
    const full = computeTax({ ...p.input, month: 12 });
    const lines = [[ui.colMonth, ui.colCumTaxable, ui.colMonthTax, ui.colCumTax, ui.colTakeHome].join(","), ...full.rows.map((r) => [r.month, money(r.cumulativeTaxable), money(r.monthTax), money(r.cumulativeTax), money(r.takeHome)].join(","))].join("\r\n");
    const blob = new Blob(["\ufeff" + lines], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `个税明细-${p.input.month}月.csv`; document.body.appendChild(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    setExported(true);
  };

  const reset = () => { setRaw(SAMPLE); setState("idle"); setResult(null); };

  const sections = content.sections || [];
  const closing = sections.find((s) => s.id === "closing");
  const others = sections.filter((s) => s.id !== "closing");
  const sample = computeTax({ salary: 12000, insurance: 2000, deduction: 1500, other: 0, month: 12 });

  const field = (id: string, label: string, control: ReactNode) => (
    <Field label={label} htmlFor={id} value={<span className="ss-field-unit">{ui.perMonth}</span>}>{control}</Field>
  );

  return (
    <SiteChrome config={config} path="/" language={language}>
      <HeroTool title={content.h1} id="top" intro={<span className="ss-hero-intro-text">{inline(content.heroText)}</span>}>
        {/* The capability surface: QA's probes and runtime look for this attribute. */}
        <div data-capability="salary-tax" data-operation="tool-spec" data-state={state === "working" ? "working" : state === "result" && result ? "success" : state === "error" ? "error" : "idle"}>
        <ToolFrame
          id="salary-tax"
          label={ui.toolLabel}
          state={state}
          error={state === "error" ? "invalid_input" : undefined}
          input={
            <>
            <form id="salary-tax-form" className="ss-tool-form" onSubmit={(e) => { e.preventDefault(); run(); }} noValidate>
              <Fields columns={2}>
                {field("monthly-salary", ui.salaryLabel, <input id="monthly-salary" name="monthly-salary" data-tool-input="monthly-salary" type="text" inputMode="decimal" value={raw["monthly-salary"]} onChange={set("monthly-salary")} placeholder="12000" autoComplete="off" aria-invalid={state === "error"} />)}
                {field("monthly-insurance", ui.insuranceLabel, <input id="monthly-insurance" name="monthly-insurance" data-tool-input="monthly-insurance" type="text" inputMode="decimal" value={raw["monthly-insurance"]} onChange={set("monthly-insurance")} placeholder="2000" autoComplete="off" />)}
                {field("monthly-deduction", ui.deductionLabel, <input id="monthly-deduction" name="monthly-deduction" data-tool-input="monthly-deduction" type="text" inputMode="decimal" value={raw["monthly-deduction"]} onChange={set("monthly-deduction")} placeholder="1500" autoComplete="off" />)}
                <Field label={ui.monthLabel} htmlFor="month-index">
                  <select id="month-index" name="month-index" data-tool-input="month-index" value={raw["month-index"]} onChange={set("month-index")}>
                    {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={String(i + 1)}>{formatMessage(ui.monthUnit, { n: i + 1 })}</option>)}
                  </select>
                </Field>
              </Fields>
              {state === "error" ? <p className="ss-field-error" role="alert">{ui.toolError}</p> : null}
            </form>
            <PrimaryAction data-jtbd-action="salary-tax" type="submit" form="salary-tax-form">{ui.toolStart}</PrimaryAction>
            </>
          }
          optionsLabel={ui.optionsLabel}
          options={<Fields><Field label={ui.otherLabel} htmlFor="other-deduction" value={<span className="ss-field-unit">{ui.perMonth}</span>}><input id="other-deduction" name="other-deduction" data-tool-input="other-deduction" type="text" inputMode="decimal" value={raw["other-deduction"]} onChange={set("other-deduction")} placeholder="0" autoComplete="off" /></Field></Fields>}
          result={result && state === "result" ? <div ref={resultRef}><Result result={result} input={inputs} ui={ui} language={language} onExport={exportCsv} onCopy={copy} copyState={copyState} /></div> : <p className="ss-result-empty">{ui.emptyHint}</p>}
        />
        </div>
      </HeroTool>
      <div className="ss-tool-actions ss-tool-under"><p className="ss-export-note" aria-live="polite">{exported ? ui.exported : copyState === "copied" ? ui.copied : ""}</p><button type="button" className="ss-link-button" onClick={reset}>{ui.resetInputs}</button></div>

      {others.map((s) => (
        <CopySection key={s.id} section={s} aside={s.id === "example-note" ? <figure className="ss-figure">{stepChart(sample, ui)}<figcaption>{formatMessage(ui.jumpNote, { month: 11, rate: "10%" })}</figcaption></figure> : undefined} />
      ))}
      {content.faq?.length ? <Section id="faq" title="常见问题"><Faq items={content.faq} /></Section> : null}
      {closing ? <BackToTool id="closing" title={closing.title} line={closing.body} label="回到计算器" /> : null}
    </SiteChrome>
  );
}

export default function HomePage(props: NativeRouteProps) {
  return <HomePageInner {...props} />;
}
