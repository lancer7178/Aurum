"use client";

import { useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Printer, Share2 } from "lucide-react";
import { cairoTime, type Copy, type Format } from "@/lib/workspace";

export type ReportSection = { title: string; rows: [string, string][] };

export function ReportControls({ title, sections, copy, format, note }: {
  title: string; sections: ReportSection[]; copy: Copy; format: Format; note?: string;
}) {
  const [generated, setGenerated] = useState<number | null>(null);
  const [status, setStatus] = useState("");
  const [manual, setManual] = useState("");
  const lang = format.locale.startsWith("ar") ? "ar" : "en";

  function baseLines(at: number) {
    return ["AURUM TRACKER", title, `${copy.generated} · ${cairoTime(at, format)}`, `${copy.currency} · EGP`];
  }

  async function share() {
    const text = [...baseLines(Date.now()),
      ...sections.flatMap((section) => ["", section.title, ...section.rows.map(([key, value]) => `${key}: ${value}`)]),
      note, copy.disclaimer].filter(Boolean).join("\n");
    setManual("");
    setStatus("");
    if (navigator.share) {
      try { await navigator.share({ title, text }); return; }
      catch (error) { if (error instanceof Error && error.name === "AbortError") return; }
    }
    try {
      if (!navigator.clipboard) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(text);
      setStatus(copy.copied);
    } catch {
      setManual(text);
    }
  }

  function print() {
    flushSync(() => setGenerated(Date.now()));
    if (document.fonts.status === "loaded") window.print();
    else void document.fonts.ready.then(() => window.print());
  }

  return <>
    <div className="aurum-actions">
      <button type="button" className="aurum-button" onClick={print}><Printer size={16} aria-hidden="true" />{copy.print}</button>
      <button type="button" className="aurum-button" onClick={share}><Share2 size={16} aria-hidden="true" />{copy.share}</button>
      {status && <span className="aurum-disclaimer" role="status">{status}</span>}
    </div>
    {manual && <label className="aurum-field"><span>{copy.copyManually}</span>
      <textarea rows={6} readOnly value={manual} onFocus={(event) => event.target.select()} />
    </label>}
    {generated !== null && createPortal(
      <article className="aurum-report" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
        <header><p className="aurum-report-brand">AURUM TRACKER</p><h1>{title}</h1>
          <p>{copy.generated} · {cairoTime(generated, format)} <span dir="ltr">· EGP</span></p></header>
        {sections.map((section, i) => <section key={i}>
          <h2>{section.title}</h2>
          <dl>{section.rows.map(([label, value]) =>
            <div key={label}><dt>{label}</dt><dd><bdi>{value}</bdi></dd></div>)}</dl>
        </section>)}
        <footer>{note && <p>{note}</p>}<p>{copy.disclaimer}</p></footer>
      </article>, document.body)}
  </>;
}
