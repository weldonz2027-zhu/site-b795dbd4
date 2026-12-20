import { SiteChrome } from "../site/SiteChrome";
import { PageBody, BackToTool, Prose } from "../site/ContentParts";
import { Section } from "../Layout";
import type { NativeRouteProps } from "./registry";

/** 专项附加扣除标准: every deduction's amount, who qualifies and how it is shared; the monthly total goes back into the calculator. */
export default function SpecialDeductionsPage({ content, config, route }: NativeRouteProps) {
  const language = (route as { language?: string } | undefined)?.language || "zh-CN";
  const s = content.sections || [];
  const closing = s.find((x) => x.id === "missed-deductions");
  const rest = s.filter((x) => x.id !== "missed-deductions");
  return (
    <SiteChrome config={config} path="/special-deductions/" language={language}>
      <section className="ss-pagehead ss-lines ss-band">
        <div className="ss-container">
          <h1>{content.h1}</h1>
          <Prose>{content.heroText}</Prose>
          <a className="ss-primary ss-button-link" href={content.ctas?.[0]?.href ?? "/#salary-tax"}>{content.ctas?.[0]?.label ?? "打开计算器"}</a>
        </div>
      </section>
      {rest.map((x) => <PageBody key={x.id} content={{ ...content, sections: [x], faq: [] }} />)}
      {closing ? <BackToTool id={closing.id} title={closing.title} line={closing.body} label={content.ctas?.[0]?.label ?? "去计算器填我的扣除金额"} /> : null}
      <Section id="related" title="相关页面">
        <Prose>{`计算器读入哪些数字、不做什么，见[关于本站](/about/#not-included)；年终奖是单独计税还是并入综合所得更省，见[年终奖个税计算器](/year-end-bonus/)；本站怎样处理你填的数字，见[隐私说明](/privacy/)。`}</Prose>
      </Section>
    </SiteChrome>
  );
}
