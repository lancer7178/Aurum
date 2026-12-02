"use client";

import { useId } from "react";
import { decimal, optionalDecimal } from "@/lib/calculations";
import { KARATS, type Karat } from "@/lib/market";
import { karatText, type Copy, type Format } from "@/lib/workspace";
import { SelectField } from "./Primitives";

export function KaratField({ value, onChange, label, copy, format }: {
  value: Karat; onChange: (karat: Karat) => void; label?: string; copy: Copy; format: Format;
}) {
  return <SelectField label={label ?? copy.karat} value={value} onChange={(e) => onChange(Number(e.target.value) as Karat)}>
    {KARATS.map((karat) => <option key={karat} value={karat}>{karatText(karat, copy, format)}</option>)}
  </SelectField>;
}

export function DecimalField({ label, value, onChange, copy, optional = false, unit }: {
  label: string; value: string; onChange: (value: string) => void; copy: Copy; optional?: boolean; unit?: string;
}) {
  const id = useId();
  const invalid = value.trim() !== "" && (optional ? optionalDecimal(value) : decimal(value)) === null;
  return <div className="aurum-field">
    <label htmlFor={id} className="aurum-field-label"><span>{label}</span>{unit && <bdi dir="ltr">({unit})</bdi>}</label>
    <input id={id} inputMode="decimal" value={value} maxLength={16} placeholder="0"
      aria-invalid={invalid || undefined} aria-describedby={invalid ? id + "-error" : undefined}
      onChange={(event) => onChange(event.target.value)} />
    {invalid && <span id={id + "-error"} className="aurum-field-error">{copy.invalid}</span>}
  </div>;
}

export function Breakdown({ rows }: {rows: [string, string][]}) {
  return <dl className="aurum-lines">{rows.map(([label, value]) =>
    <div key={label}><dt>{label}</dt><dd><bdi>{value}</bdi></dd></div>)}</dl>;
}
