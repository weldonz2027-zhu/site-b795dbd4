"use client";

import { useMemo, useState } from "react";

import { SiteChrome } from "../site/SiteChrome";
import { PageBody, Prose } from "../site/ContentParts";
import { Fields, Field, Section, ToolFrame, PrimaryAction } from "../Layout";
import { BRACKETS, cumulativeTax, type TaxInputs } from "../../lib/salary-tax";
import type { NativeRouteProps } from "./registry";

// 年终奖个税计算器: separate taxation beside combined, with the critical point.

const SAMPLE = { bonus: "30000", salary: "10000", insurance: "2000", deduction: "1500" };

// 全年一次性奖金单独计税：奖金 ÷ 12 找月度税率表，税额 = 奖金 × 税率 − 速算扣除数（月表口径）。
const BONUS_QUICK = [0, 210, 1410, 2660, 4410, 7160, 15160];
const bonusTax = (bonus: number) => {
  const i = BRACKETS.findIndex((b) => bonus <= b.upTo);
  const k = i < 0 ? BRACKETS.length - 1 : i;
  return Math.round((bonus * BRACKETS[k].rate - BONUS_QUICK[k] + Number.EPSILON) * 100) / 100;
};

const money = (n: number) => (Number.isFinite(n) ? n.toLocaleString("zh-CN", { maximumFractionDigits: 2, minimumFractionDigits: 0 }) : "—");
const num = (s: string) => {
  const v = Number(String(s).replace(/[,，\s]/g, ""));
  return s.trim() !== "" && Number.isFinite(v) && v >= 0 ? v : null;
};

interface BonusPoint { bonusAt: number; from: number; to: number; jump: number; rate: string }

function compare(bonus: number, salary: number, insurance: number, deduction: number) {
  const quotient = bonus / 12;
  const found = BRACKETS.findIndex((b) => bonus <= b.upTo);
  const bracket = found < 0 ? BRACKETS.length - 1 : found;
  const b = BRACKETS[bracket];
  const separateTax = bonusTax(bonus);
  const monthlyTaxable = Math.max(0, salary - insurance - deduction - 5000);
  const annualTaxable = monthlyTaxable * 12;
  const taxWithout = cumulativeTax(annualTaxable);
  const taxWith = cumulativeTax(annualTaxable + bonus);
  const combinedTax = Math.round((taxWith - taxWithout + Number.EPSILON) * 100) / 100;
  // The next critical point above this bonus: one yuan past a bracket's ceiling.
  const next = BRACKETS.filter((x) => x.upTo + 1 > bonus && x.upTo < Number.MAX_SAFE_INTEGER).sort((x, y) => x.upTo - y.upTo)[0];
  let point: BonusPoint | null = null;
  if (next) {
    const at = next.upTo;
    const jump = Math.round((bonusTax(at + 1) - bonusTax(at) + Number.EPSILON) * 100) / 100;
    point = { bonusAt: at + 1, from: bonusTax(at), to: bonusTax(at + 1), jump, rate: BRACKETS[Math.min(BRACKETS.indexOf(next) + 1, BRACKETS.length - 1)].label };
  }
  return { quotient, bracket, rate: b.rate, quick: BONUS_QUICK[bracket], separateTax, monthlyTaxable, annualTaxable, taxWithout, taxWith, combinedTax, point };
}

export default function YearEndBonusPage({ content, config, route }: NativeRouteProps) {
  const language = (route as { language?: string } | undefined)?.language || "zh-CN";
  const [raw, setRaw] = useState<Record<string, string>>(SAMPLE);
  const sample = () => { const n = (k: keyof typeof SAMPLE) => Number(SAMPLE[k]); return { bonus: n("bonus"), salary: n("salary"), insurance: n("insurance"), deduction: n("deduction") }; };
  const [state, setState] = useState<"idle" | "result" | "error">("result");
  const [result, setResult] = useState<ReturnType<typeof compare> | null>(() => { const s = sample(); return compare(s.bonus, s.salary, s.insurance, s.deduction); });
  const [inputs, setInputs] = useState(sample);

  const parsed = useMemo(() => {
    const bonus = num(raw.bonus), salary = num(raw.salary), insurance = num(raw.insurance), deduction = num(raw.deduction);
    return bonus === null || salary === null || insurance === null || deduction === null ? null : { bonus, salary, insurance, deduction };
  }, [raw]);

  const run = () => {
    if (!parsed) { setState("error"); setResult(null); return; }
    setResult(compare(parsed.bonus, parsed.salary, parsed.insurance, parsed.deduction));
    setInputs(parsed);
    setState("result");
  };
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setRaw((prev) => ({ ...prev, [k]: e.target.value }));
    if (state === "error") setState("idle");
  };
  const reset = () => { const s = sample(); setRaw(SAMPLE); setResult(compare(s.bonus, s.salary, s.insurance, s.deduction)); setInputs(s); setState("result"); };

  const sections = content.sections || [];
  const toolSection = sections.find((s) => s.id === "bonus-calculator");
  const rest = sections.filter((s) => s.id !== "bonus-calculator");
  const r = result && state === "result" ? result : null;
  const better = r ? (r.combinedTax < r.separateTax ? "并入综合所得" : r.combinedTax > r.separateTax ? "单独计税" : "两种方法") : null;
  const diff = r ? Math.abs(r.separateTax - r.combinedTax) : 0;

  const field = (id: string, label: string, unit?: string) => (
    <Field label={label} htmlFor={id} value={unit ? <span className="ss-field-unit">{unit}</span> : undefined}>
      <input id={id} name={id} data-tool-input={id} type="text" inputMode="decimal" value={raw[id]} onChange={set(id)} placeholder={SAMPLE[id as keyof typeof SAMPLE]} autoComplete="off" />
    </Field>
  );

  return (
    <SiteChrome config={config} path="/year-end-bonus/" language={language}>
      <section className="ss-pagehead ss-lines ss-band">
        <div className="ss-container">
          <h1>{content.h1}</h1>
          <Prose>{content.heroText}</Prose>
          <a className="ss-primary ss-button-link" href="#bonus-calculator">开始对比</a>
        </div>
      </section>

      {toolSection ? (
        <section id={toolSection.id} className="ss-section ss-lines" data-section-id={toolSection.id}>
          <div className="ss-container">
            <h2>{toolSection.title}</h2>
            <Prose>{toolSection.body}</Prose>
            <div data-capability="year-end-bonus" data-operation="tool-spec" data-state={r ? "success" : state === "error" ? "error" : "idle"}>
              <ToolFrame
                id="year-end-bonus"
                label="年终奖个税计算器"
                state={state}
                error={state === "error" ? "invalid_input" : undefined}
                input={
                  <>
                    <form id="year-end-bonus-form" className="ss-tool-form" onSubmit={(e) => { e.preventDefault(); run(); }} noValidate>
                      <Fields columns={2}>
                        {field("bonus", "年终奖金额")}
                        {field("salary", "当月工资（税前）")}
                      </Fields>
                      <details className="ss-tool-more">
                        <summary>更多扣除</summary>
                        <Fields columns={2}>
                          {field("insurance", "每月五险一金")}
                          {field("deduction", "每月专项附加扣除")}
                        </Fields>
                      </details>
                      {state === "error" ? <p className="ss-field-error" role="alert">请填写 0 或正数金额，不要留空。</p> : null}
                    </form>
                    <PrimaryAction data-jtbd-action="year-end-bonus" type="submit" form="year-end-bonus-form">计算两种方法</PrimaryAction>
                    <button type="button" className="ss-link-button" onClick={reset}>恢复示例</button>
                  </>
                }
                result={r ? (
                  <div className="ss-result" data-state="success" data-tool-output="">
                    <p className="ss-result-title">{better}到手更多，税额相差 {money(diff)} 元</p>
                    <div className="ss-compare">
                      <div className="ss-compare-col">
                        <h3>单独计税</h3>
                        <p className="ss-take-home"><span className="ss-figure">{money(inputs.bonus - r.separateTax)}</span><span className="ss-unit">元到手</span></p>
                        <dl className="ss-figures">
                          <div><dt>税额</dt><dd>{money(r.separateTax)}</dd></div>
                          <div><dt>商数（÷12）</dt><dd>{money(r.quotient)}</dd></div>
                          <div><dt>税率</dt><dd>{r.rate * 100}%</dd></div>
                          <div><dt>速算扣除数</dt><dd>{money(r.quick)}</dd></div>
                        </dl>
                        <p className="ss-bracket">{money(inputs.bonus)} ÷ 12 = {money(r.quotient)}，{money(inputs.bonus)} × {r.rate * 100}% − {money(r.quick)} = {money(r.separateTax)}；到手 {money(inputs.bonus)} − {money(r.separateTax)} = {money(inputs.bonus - r.separateTax)}。</p>
                      </div>
                      <div className="ss-compare-col">
                        <h3>并入综合所得</h3>
                        <p className="ss-take-home"><span className="ss-figure">{money(inputs.bonus - r.combinedTax)}</span><span className="ss-unit">元到手</span></p>
                        <dl className="ss-figures">
                          <div><dt>奖金多缴税额</dt><dd>{money(r.combinedTax)}</dd></div>
                          <div><dt>全年应纳税所得额（不含奖金）</dt><dd>{money(r.annualTaxable)}</dd></div>
                          <div><dt>并入后全年税额</dt><dd>{money(r.taxWith)}</dd></div>
                          <div><dt>不并入全年税额</dt><dd>{money(r.taxWithout)}</dd></div>
                        </dl>
                        <p className="ss-bracket">不并入全年税额 {money(r.taxWithout)}；并入后 {money(r.taxWith)}；奖金多缴 {money(r.taxWith)} − {money(r.taxWithout)} = {money(r.combinedTax)}，到手 {money(inputs.bonus - r.combinedTax)}。</p>
                      </div>
                    </div>
                    {r.point ? (
                      <p className="ss-jump">最近的临界点：年终奖 {money(r.point.bonusAt)} 元起跳到 {r.point.rate} 一档，税额从 {money(r.point.from)} 跳到 {money(r.point.to)}，多发 1 元多扣约 {money(r.point.jump)} 元。</p>
                    ) : null}
                  </div>
                ) : <p className="ss-result-empty">填入年终奖和当月工资，两种方法的结果并排出现在这里。</p>}
              />
            </div>
          </div>
        </section>
      ) : null}

      {rest.map((x) => <PageBody key={x.id} content={{ ...content, sections: [x], faq: [] }} />)}
      {content.faq?.length ? <PageBody content={{ ...content, sections: [], faq: content.faq }} /> : null}

      <Section id="related" title="相关页面">
        <Prose>{`扣除项的金额与条件见[专项附加扣除标准](/special-deductions/)；每月工资的预扣明细见[首页工资个税计算器](/)。`}</Prose>
      </Section>
    </SiteChrome>
  );
}

