"use client";

import { useState } from "react";
import { conversion, decimal, goldValue, optionalDecimal, priceDecimal, sellingValue } from "@/lib/calculations";
import type { Karat, MarketState } from "@/lib/market";
import { currencyText, gramsText, piastreText, type Copy, type Format } from "@/lib/workspace";
import { Breakdown, DecimalField, KaratField } from "./CalculatorFields";
import { MarketNotice } from "./MarketView";
import { Disclaimer, PageHeading, Panel } from "./Primitives";
import { useMarket } from "./useMarket";

const MODES = ["simple", "buy", "sell", "convert"] as const;
type Mode = (typeof MODES)[number];

export default function GoldCalculator({ initial, copy, format }: {initial: MarketState; copy: Copy; format: Format}) {
  const [mode, setMode] = useState<Mode>("simple");
  const [karat, setKarat] = useState<Karat>(21);
  const [target, setTarget] = useState<Karat>(18);
  const [weight, setWeight] = useState("");
  const [deductions, setDeductions] = useState("");
  const state = useMarket(initial);
  const rate = mode === "buy" ? state.quote?.ask[karat] : mode === "sell" ? state.quote?.bid[karat] : state.quote?.spot[karat];
  const grams = decimal(weight);
  const discount = optionalDecimal(deductions);
  const price = priceDecimal(rate);
  const converted = grams === null ? null : conversion(grams, karat, target);
  const sale = grams !== null && price !== null && discount !== null ? sellingValue(grams, price, discount) : null;
  const total = mode === "sell" ? sale?.total ?? null : grams !== null && price !== null ? goldValue(grams, price) : null;
  const heading = mode === "sell" ? copy.sellingValue : mode === "buy" ? copy.purchaseValue : mode === "convert" ? copy.equivalent : copy.rawValue;
  const priceLabel = mode === "sell" ? copy.bid : mode === "buy" ? copy.ask : copy.spot;

  return <div className="aurum-frame">
    <PageHeading title={copy.calculator} description={copy.calculatorIntro} />
    <div className="aurum-pills">{MODES.map((value) =>
      <button className="aurum-button" key={value} type="button" aria-pressed={value === mode} onClick={() => setMode(value)}>{copy[value]}</button>)}</div>
    <div className="aurum-split">
      <Panel title={copy[mode]}>
        <div className="aurum-form">
          <KaratField copy={copy} format={format} value={karat} onChange={setKarat} label={mode === "convert" ? copy.fromKarat : undefined} />
          <DecimalField copy={copy} label={copy.weight} value={weight} onChange={setWeight} />
          {mode === "sell" && <DecimalField copy={copy} label={copy.deductions} value={deductions} onChange={setDeductions} unit="EGP" optional />}
          {mode === "convert" && <KaratField copy={copy} format={format} value={target} onChange={setTarget} label={copy.toKarat} />}
        </div>
      </Panel>
      <Panel title={heading} className="aurum-form">
        <p className="aurum-price" aria-live="polite"><bdi>{mode === "convert"
          ? gramsText(converted?.equivalent ?? null, format) : piastreText(total, format)}</bdi></p>
        {mode === "convert"
          ? <><Breakdown rows={[[copy.pureContent, gramsText(converted?.pure ?? null, format)]]} /><p className="aurum-disclaimer">{copy.conversionNote}</p></>
          : <>
            <Breakdown rows={[[`${priceLabel} · ${copy.gram}`, currencyText(rate ?? null, format)],
              ...(mode === "sell" ? [[copy.deductions, piastreText(sale?.deductions ?? null, format)] as [string, string]] : [])]} />
            {price === null && <p className="aurum-warning" role="status">{copy.noRate}</p>}
            {sale?.total === null && <p className="aurum-field-error" role="status">{copy.deductionsExceed}</p>}
            <MarketNotice state={state} copy={copy} format={format} />
          </>}
      </Panel>
    </div>
    {(mode === "sell" || mode === "buy") && <p className="aurum-disclaimer">{copy.noDealer}</p>}
    <Disclaimer copy={copy} />
  </div>;
}
