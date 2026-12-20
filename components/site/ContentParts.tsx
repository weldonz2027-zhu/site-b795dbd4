import type { ReactNode } from "react";
import { Cards, Closing, Faq, Section, Points } from "../Layout";
import { inline } from "../Layout";
import type { PageContent, PageSection } from "../../lib/content";

type Item = string | { title?: string; text?: string; body?: string };

const itemParts = (it: Item): { title?: string; text?: string } =>
  typeof it === "string" ? { text: it } : { title: it.title, text: it.text ?? it.body };

/** The copy's links as real links, kept in the site's reading column. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="ss-prose">{typeof children === "string" ? children.split(/\n{2,}/).filter(Boolean).map((p, i) => <p key={i}>{inline(p)}</p>) : children}</div>;
}

/** The copy's table, or an empty frame never: no rows, no table. */
export function CopyTable({ table, caption }: { table: NonNullable<PageSection["table"]>; caption?: string }) {
  const t = table as unknown as { columns?: string[]; head?: string[]; headers?: string[]; rows?: string[][]; caption?: string };
  const head = t.columns ?? t.head ?? t.headers ?? [];
  const rows = t.rows ?? [];
  if (!rows.length) return null;
  return (
    <table className="ss-table">
      {caption || t.caption ? <caption>{caption ?? t.caption}</caption> : null}
      {head.length ? <thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead> : null}
      <tbody>{rows.map((r, i) => <tr key={i}>{((r as { cells?: string[] }).cells ?? (r as unknown as string[])).map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>)}</tbody>
    </table>
  );
}

/** A section of the approved copy, by the kind of content it holds (steps, table, items, prose). */
export function CopySection({ section, level = 2, aside }: { section: PageSection; level?: 2 | 3; aside?: ReactNode }) {
  const steps = (section.steps as Item[] | undefined)?.map(itemParts);
  const items = (section.items as Item[] | undefined)?.map(itemParts);
  return (
    <Section id={section.id} title={section.title} aside={aside} level={level}>
      {section.body ? <Prose>{section.body}</Prose> : null}
      {section.table ? <CopyTable table={section.table} /> : null}
      {items ? <Cards>{items.map((it, i) => <article className="ss-card" key={i}>{it.title ? <h3>{inline(it.title)}</h3> : null}<Prose>{it.text}</Prose></article>)}</Cards> : null}
      {steps ? <Points ordered items={steps.map((s) => ({ title: s.title, text: s.text }))} /> : null}
    </Section>
  );
}

/** Every section of a page, in the order the owner set, then its questions. */
export function PageBody({ content, faqTitle = "常见问题", idPrefix = "", mapAside }: { content: PageContent; faqTitle?: string; idPrefix?: string; mapAside?: (id: string) => ReactNode }) {
  const sections = content.sections || [];
  return (
    <>
      {sections.map((s) => <CopySection key={s.id} section={s} aside={mapAside?.(s.id)} />)}
      {content.faq?.length ? <Section id={`${idPrefix}faq`} title={faqTitle}><Faq items={content.faq} /></Section> : null}
    </>
  );
}

/** The page's one closing action, in the tool's own words. */
export function BackToTool({ id = "back", title, line, label, href = "/#salary-tax" }: { id?: string; title: string; line?: string; label: string; href?: string }) {
  return (
    <Closing id={id} title={title} line={line} action={<a className="ss-primary ss-button-link" href={href}>{label}</a>} />
  );
}
