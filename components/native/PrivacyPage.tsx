import { Section } from "../Layout";
import { SiteChrome } from "../site/SiteChrome";
import { PageBody, BackToTool, Prose } from "../site/ContentParts";
import type { NativeRouteProps } from "./registry";

/** Legal pages (privacy, terms, cookies): a dated title, then the copy in dated sections with the page index beside. */
export default function PrivacyPage({ content, config, route }: NativeRouteProps) {
  const language = (route as { language?: string } | undefined)?.language || "zh-CN";
  const sections = [...(content.sections || [])];
  if (!sections.some((s) => s.id === "your-files")) sections.push({ id: "your-files", title: "你的文件", body: "在你设备上运行的处理不会上传任何文件。本站只匿名记录每次处理的概况（如时长、格式、是否成功），不记录文件内容或文件名。" });
  const body = { ...content, sections };
  return (
    <SiteChrome config={config} path="/privacy/" language={language}>
      <section className="ss-pagehead ss-lines ss-band">
        <div className="ss-container"><h1>{content.h1}</h1><Prose>{content.heroText}</Prose></div>
      </section>
      <PageBody content={body} mapAside={(id) => id === "last-updated" ? <p className="ss-updated"><time dateTime="2026-12-20">2026 年 12 月 20 日</time></p> : undefined} />
      <BackToTool id="closing" title="算完个税，接着看别的" label="回到计算器" />
    </SiteChrome>
  );
}
