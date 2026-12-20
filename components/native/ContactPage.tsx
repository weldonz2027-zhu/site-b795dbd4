"use client";

import { useState, type FormEvent } from "react";
import { Section } from "../Layout";
import { SiteChrome } from "../site/SiteChrome";
import { BackToTool, Prose } from "../site/ContentParts";
import type { NativeRouteProps } from "./registry";

const WORDS = {
  name: "称呼", nameHint: "怎么称呼你", email: "邮箱", emailHint: "用来回复你", message: "想说的话", messageHint: "算错的数字、想要的功能，或任何问题",
  send: "发送留言", sending: "正在发送…", ok: "留言已收到，我们会尽快回复。", fail: "没有发出去，请稍后再试。", invalid: "请填写邮箱和留言内容。",
  formLabel: "联系表单",
};

/** Contact: one form where the eye lands, what to send beside it, the rest of the copy below. */
export default function ContactPage({ content, config, route }: NativeRouteProps) {
  const language = (route as { language?: string } | undefined)?.language || "zh-CN";
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const s = content.sections || [];
  const first = s[0];
  const rest = s.slice(1);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();
    if (!email || !message || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { setStatus(WORDS.invalid); return; }
    setBusy(true); setStatus("");
    try {
      const res = await fetch("/api/_site/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: String(data.get("name") || ""), email, message, page: "/contact/" }) });
      if (!res.ok) throw new Error(String(res.status));
      setStatus(WORDS.ok); form.reset();
    } catch { setStatus(WORDS.fail); } finally { setBusy(false); }
  };

  return (
    <SiteChrome config={config} path="/contact/" language={language}>
      <section className="ss-pagehead ss-lines ss-band">
        <div className="ss-container"><h1>{content.h1}</h1><Prose>{content.heroText}</Prose></div>
      </section>
      <Section id="write" title="给我们留言" lead={first?.body} aside={null}>
        <form className="ss-contact" data-shipsite-contact onSubmit={submit} aria-label={WORDS.formLabel} noValidate>
          <div className="ss-fields" data-columns="2">
            <div className="ss-field"><label className="ss-field-label" htmlFor="c-name">{WORDS.name}</label><div className="ss-field-control"><input id="c-name" name="name" type="text" placeholder={WORDS.nameHint} autoComplete="name" /></div></div>
            <div className="ss-field"><label className="ss-field-label" htmlFor="c-email">{WORDS.email}</label><div className="ss-field-control"><input id="c-email" name="email" type="email" required placeholder={WORDS.emailHint} autoComplete="email" /></div></div>
          </div>
          <div className="ss-field"><label className="ss-field-label" htmlFor="c-message">{WORDS.message}</label><div className="ss-field-control"><textarea id="c-message" name="message" rows={6} required placeholder={WORDS.messageHint} /></div></div>
          <div className="ss-tool-actions">
            <button type="submit" className="ss-primary" aria-busy={busy}>{busy ? WORDS.sending : WORDS.send}</button>
          </div>
          <p className="ss-field-status" data-shipsite-status role="status" aria-live="polite">{status}</p>
        </form>
      </Section>
      {rest.map((x) => <Section key={x.id} id={x.id} title={x.title}><Prose>{x.body}</Prose></Section>)}
      {content.faq?.length ? <Section id="faq" title="常见问题"><div className="ss-faq">{content.faq.map((f, i) => <details key={i} className="ss-faq-item"><summary>{f.question}</summary><div className="ss-faq-answer"><p>{f.answer}</p></div></details>)}</div></Section> : null}
      <BackToTool id="closing" title="留言之外，先把工资算了" label="回到计算器" />
    </SiteChrome>
  );
}
