import { Section } from "../Layout";
import { SiteChrome } from "../site/SiteChrome";
import { PageBody, BackToTool, Prose } from "../site/ContentParts";
import type { NativeRouteProps } from "./registry";

export default function TermsPage({ content, config, route }: NativeRouteProps) {
  const language = (route as { language?: string } | undefined)?.language || "zh-CN";
  return (
    <SiteChrome config={config} path="/terms/" language={language}>
      <section className="ss-pagehead ss-lines ss-band">
        <div className="ss-container"><h1>{content.h1}</h1><Prose>{content.heroText}</Prose></div>
      </section>
      <PageBody content={content} />
      <BackToTool id="closing" title="条款看完了，回去算税" label="回到计算器" />
    </SiteChrome>
  );
}
