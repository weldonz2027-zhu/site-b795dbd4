import { Section } from "../Layout";
import { SiteChrome } from "../site/SiteChrome";
import { PageBody, BackToTool, Prose } from "../site/ContentParts";
import type { NativeRouteProps } from "./registry";

export default function CookiesPage({ content, config, route }: NativeRouteProps) {
  const language = (route as { language?: string } | undefined)?.language || "zh-CN";
  return (
    <SiteChrome config={config} path="/cookies/" language={language}>
      <section className="ss-pagehead ss-lines ss-band">
        <div className="ss-container"><h1>{content.h1}</h1><Prose>{content.heroText}</Prose></div>
      </section>
      <PageBody content={bodyWithKinds(content)} />
      <BackToTool id="closing" title="没有 Cookie 跟着你，放心算" label="回到计算器" />
    </SiteChrome>
  );
}

function bodyWithKinds(c: NativeRouteProps["content"]) { return c; }
