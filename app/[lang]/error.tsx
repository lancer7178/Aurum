"use client";

import { useParams } from "next/navigation";
import ar from "@/app/dictionaries/workspace-ar.json";
import en from "@/app/dictionaries/workspace-en.json";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const copy = useParams().lang === "ar" ? ar : en;
  return <div className="aurum-frame"><section className="aurum-panel aurum-form">
    <h1 className="aurum-panel-title">{copy.appError}</h1>
    <div><button className="aurum-button" type="button" onClick={reset}>{copy.retry}</button></div>
  </section></div>;
}
