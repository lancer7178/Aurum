"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { Printer, Share2 } from "lucide-react";
import { cairoTime, type Copy, type Format } from "@/lib/workspace";

export type ReportSection = { title: string; rows: [string, string][] };
type PrintSnapshot = { title: string; at: string; sections: ReportSection[]; note?: string };

export function ReportControls({ title, sections, copy, format, note }: {
  title: string; sections: ReportSection[]; copy: Copy; format: Format; note?: string;
}) {
  const [snapshot, setSnapshot] = useState<PrintSnapshot | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [status, setStatus] = useState("");
  const [manual, setManual] = useState("");
  const printTitle = useRef<{previous: string; temporary: string} | null>(null);
  const lang = format.locale.startsWith("ar") ? "ar" : "en";

  useEffect(() => {
    function restoreTitle() {
      const record = printTitle.current;
      if (record && document.title === record.temporary) document.title = record.previous;
      printTitle.current = null;
    }
    function finish() {
      restoreTitle();
      setSnapshot(null);
    }
    window.addEventListener("afterprint", finish);
    return () => {
      window.removeEventListener("afterprint", finish);
      restoreTitle();
    };
  }, []);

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

  async function print() {
    setStatus("");
    if (typeof window.print !== "function") {
      setStatus(copy.printUnavailable);
      return;
    }
    const report = { title, at: cairoTime(Date.now(), format), sections, note };
    flushSync(() => {
      setSnapshot(report);
      setPreparing(true);
    });
    const temporary = report.title + " · Aurum Tracker";
    printTitle.current = { previous: printTitle.current?.previous ?? document.title, temporary };
    document.title = temporary;
    try {
      if (document.fonts.status !== "loaded") await document.fonts.ready;
      window.print();
    } catch {
      if (document.title === temporary && printTitle.current) document.title = printTitle.current.previous;
      printTitle.current = null;
      setSnapshot(null);
      setStatus(copy.printUnavailable);
    } finally {
      setPreparing(false);
    }
  }

  return <>
    <div className="aurum-actions">
      <button type="button" className="aurum-button" disabled={preparing} onClick={print}>
        <Printer size={16} aria-hidden="true" />{preparing ? copy.loading : copy.print}
      </button>
      <button type="button" className="aurum-button" onClick={share}><Share2 size={16} aria-hidden="true" />{copy.share}</button>
      {status && <span className="aurum-disclaimer" role="status">{status}</span>}
    </div>
    {manual && <label className="aurum-field"><span>{copy.copyManually}</span>
      <textarea rows={6} readOnly value={manual} onFocus={(event) => event.target.select()} />
    </label>}
    {snapshot !== null && createPortal(
      <article className="aurum-report" lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
        <header><p className="aurum-report-brand">AURUM TRACKER</p><h1>{snapshot.title}</h1>
          <p>{copy.generated} · {snapshot.at} <span dir="ltr">· EGP</span></p></header>
        {snapshot.sections.map((section, i) => <section key={i}>
          <h2>{section.title}</h2>
          <dl>{section.rows.map(([label, value]) =>
            <div key={label} className={label === copy.final || label === copy.weightValue ? "aurum-report-total" : undefined}>
              <dt>{label}</dt><dd><bdi>{value}</bdi></dd>
            </div>)}</dl>
        </section>)}
        <footer>{snapshot.note && <p>{snapshot.note}</p>}<p>{copy.disclaimer}</p></footer>
      </article>, document.body)}
  </>;
}
