"use client";

import { decimal, optionalDecimal } from "@/lib/calculations";
import { KARATS, type Karat } from "@/lib/market";
import { numberText, type Copy, type Format } from "@/lib/workspace";
import { SelectField } from "./Primitives";

export function KaratField({ value, onChange, label, copy, format }: {
  value: Karat; onChange: (karat: Karat) => void; label?: string; copy: Copy; format: Format;
}) {
  return <SelectField label={label ?? copy.karat} value={value} onChange={(e) => onChange(Number(e.target.value) as Karat)}>
    {KARATS.map((karat) => <option key={karat} value={karat}>{format.locale.startsWith("ar")
      ? `${copy.karat} ${numberText(karat, format)}` : `${karat}K`}</option>)}
  </SelectField>;
}

export function DecimalField({ label, value, onChange, copy, optional = false, unit }: {
  label: string; value: string; onChange: (value: string) => void; copy: Copy; optional?: boolean; unit?: string;
}) {
  const invalid = value.trim() !== "" && (optional ? optionalDecimal(value) : decimal(value)) === null;
  return <label className="aurum-field">
    <span className="aurum-field-label"><span>{label}</span>{unit && <bdi dir="ltr">({unit})</bdi>}</span>
    <input inputMode="decimal" value={value} maxLength={16} placeholder="0"
      aria-invalid={invalid || undefined} onChange={(event) => onChange(event.target.value)} />
    {invalid && <span className="aurum-field-error">{copy.invalid}</span>}
  </label>;
}

export function Breakdown({ rows }: {rows: [string, string][]}) {
  return <dl className="aurum-lines">{rows.map(([label, value]) =>
    <div key={label}><dt>{label}</dt><dd><bdi>{value}</bdi></dd></div>)}</dl>;
}
