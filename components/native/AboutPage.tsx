import { Section, Faq, Cards, Points } from "../Layout";
import { SiteChrome } from "../site/SiteChrome";
import { PageBody, BackToTool, Prose } from "../site/ContentParts";
import type { NativeRouteProps } from "./registry";

/** About: who keeps the calculator and on what rule it works; the rule itself as the page's figure. */
export default function AboutPage({ content, config, route }: NativeRouteProps) {
  const language = (route as { language?: string } | undefined)?.language || "zh-CN";
  const s = content.sections || [];
  const closing = s.find((x) => x.id === "closing");
  const rest = s.filter((x) => x.id !== "closing");
  return (
    <SiteChrome config={config} path="/about/" language={language}>
      <section className="ss-pagehead ss-lines ss-band">
        <div className="ss-container">
          <h1>{content.h1}</h1>
          <Prose>{content.heroText}</Prose>
          <a className="ss-primary ss-button-link" href="/#salary-tax">{content.ctas?.[0]?.label ?? "打开计算器"}</a>
        </div>
      </section>
      {rest.map((x, i) => <PageBody key={x.id} content={{ ...content, sections: [x], faq: [] } } />).slice(0, rest.length)}
      <PageBody content={{ ...content, sections: [] }} faqTitle="关于本站" />
      {closing ? <BackToTool id="closing" title={closing.title} line={closing.body} label="算一算我的到手工资" /> : null}
    </SiteChrome>
  );
}
