"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Copy as CopyIcon, Plus, RotateCcw, Trash2 } from "lucide-react";
import { calculateCollection, calculatePiece, decimal, emptyPiece, ITEM_TYPES, MAKING_METHODS, priceDecimal, type Piece } from "@/lib/calculations";
import { DRAFT_KEY, LEGACY_DRAFT_KEY, MAX_PIECES, newPieceId, restoreDraft } from "@/lib/engagement-draft";
import { KARATS, type MarketState } from "@/lib/market";
import { cairoTime, currencyText, gramsText, karatText, numberText, piastreText, type Copy, type Format } from "@/lib/workspace";
import { Breakdown, DecimalField, KaratField } from "./CalculatorFields";
import { MarketNotice } from "./MarketView";
import { Disclaimer, Empty, PageHeading, Panel, SelectField } from "./Primitives";
import { useMarket } from "./useMarket";
import { ReportControls, type ReportSection } from "./ReportControls";

const initialPiece = emptyPiece("first");
const initialPieces = [initialPiece];
const emptySnapshot = () => null;
const subscribeNone = () => () => {};
const makingUnit = (method: Piece["method"]) => method === "percent" ? "%" : method === "perGram" ? "EGP/g" : "EGP";

function readDraft() {
  try { return localStorage.getItem(DRAFT_KEY) ?? localStorage.getItem(LEGACY_DRAFT_KEY); } catch { return null; }
}

function subscribeDraft(notify: () => void) {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

function PieceEditor({ piece, index, result, rate, change, copy, format, duplicate, remove, nameRef }: {
  piece: Piece; index: number; result: ReturnType<typeof calculatePiece>; rate: number | null;
  change: (update: Partial<Piece>) => void; copy: Copy; format: Format; duplicate?: () => void; remove?: () => void;
  nameRef: (node: HTMLInputElement | null) => void;
}) {
  const label = `${copy.item} ${numberText(index + 1, format)}`;
  return <fieldset className="aurum-panel aurum-form aurum-piece">
    <legend className="sr-only">{label}</legend>
    <div className="aurum-piece-heading">
      <h2>{piece.name.trim() || label}</h2>
      <div className="aurum-actions">
        {duplicate && <button type="button" className="aurum-button" onClick={duplicate}
          aria-label={`${copy.duplicate} · ${label}`}><CopyIcon size={15} aria-hidden="true" />{copy.duplicate}</button>}
        {remove && <button type="button" className="aurum-button" onClick={remove}
          aria-label={`${copy.remove} · ${label}`}><Trash2 size={15} aria-hidden="true" />{copy.remove}</button>}
      </div>
    </div>
    <div className="aurum-form-grid">
      <label className="aurum-field"><span>{copy.itemName}</span>
        <input ref={nameRef} value={piece.name} maxLength={80} onChange={(event) => change({name: event.target.value})}
          placeholder={copy[piece.type]} />
      </label>
      <SelectField label={copy.itemType} value={piece.type} onChange={(event) => {
        const type = ITEM_TYPES.find((item) => item === event.target.value);
        if (type) change({type});
      }}>{ITEM_TYPES.map((type) => <option key={type} value={type}>{copy[type]}</option>)}</SelectField>
      <KaratField copy={copy} format={format} value={piece.karat} onChange={(karat) => change({karat})} />
      <DecimalField copy={copy} label={copy.weight} value={piece.weight} onChange={(weight) => change({weight})} />
      <SelectField label={copy.makingType} value={piece.method} onChange={(event) => {
        const method = MAKING_METHODS.find((item) => item === event.target.value);
        if (method) change({method});
      }}>{MAKING_METHODS.map((method) => <option key={method} value={method}>{copy[method]}</option>)}</SelectField>
      <DecimalField copy={copy} label={copy.makingValue} value={piece.making} onChange={(making) => change({making})}
        unit={makingUnit(piece.method)} optional />
      <DecimalField copy={copy} label={copy.fees} value={piece.fees} onChange={(fees) => change({fees})} unit="EGP" optional />
      <DecimalField copy={copy} label={copy.deductions} value={piece.deductions} onChange={(deductions) => change({deductions})} unit="EGP" optional />
    </div>
    {result.exceeds && <p className="aurum-field-error" role="status">{copy.deductionsExceed}</p>}
    <dl className="aurum-grid aurum-piece-subtotals">
      {[[copy.pricePerGram, currencyText(rate, format)], [copy.rawValue, piastreText(result.raw, format)],
        [copy.making, piastreText(result.making, format)], [copy.fees, piastreText(result.fees, format)],
        [copy.deductions, piastreText(result.deductions, format)], [copy.final, piastreText(result.total, format)]].map(([caption, value]) =>
        <div className="aurum-stat" key={caption}><dt>{caption}</dt><dd><bdi>{value}</bdi></dd></div>)}
    </dl>
  </fieldset>;
}

export default function JewelryCalculator({ initial, copy, format, engagement = false }: {
  initial: MarketState; copy: Copy; format: Format; engagement?: boolean;
}) {
  const stored = useSyncExternalStore(engagement ? subscribeDraft : subscribeNone, engagement ? readDraft : emptySnapshot, emptySnapshot);
  const saved = useMemo(() => restoreDraft(stored), [stored]);
  const [edited, setEdited] = useState<Piece[] | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const focusPiece = useRef<string | null>(null);
  const pieces = edited ?? (engagement ? saved : initialPieces);
  const state = useMarket(initial);
  const rates = state.quote?.spot;
  const group = calculateCollection(pieces, (karat) => priceDecimal(rates?.[karat]));
  const missingPrice = group.rows.some(({piece, result}) => result.weight !== null && priceDecimal(rates?.[piece.karat]) === null);

  function save(next: Piece[]) {
    setEdited(next);
    if (engagement) {
      try { localStorage.setItem(DRAFT_KEY, JSON.stringify(next)); } catch { /* The draft remains available in this tab. */ }
    }
  }

  function insert(piece: Piece, at: number) {
    focusPiece.current = piece.id;
    save([...pieces.slice(0, at), piece, ...pieces.slice(at)]);
  }

  function remove(at: number) {
    const next = pieces.filter((_, index) => index !== at);
    focusPiece.current = (next[at] ?? next[at - 1])?.id ?? null;
    if (!focusPiece.current) addButton.current?.focus();
    save(next);
  }

  const rows: [string, string][] = [
    [copy.totalWeight, gramsText(group.weight, format)],
    [copy.totalItems, numberText(pieces.length, format)],
    [copy.rawValue, piastreText(group.raw, format)], [copy.making, piastreText(group.making, format)],
    [copy.fees, piastreText(group.fees, format)], [copy.deductions, piastreText(group.deductions, format)],
    [copy.average, piastreText(group.average, format)],
  ];
  const provenance: [string, string][] = [
    [copy.source, state.quote?.source ?? copy.unavailable],
    [copy.updated, state.quote ? cairoTime(state.quote.at, format) : copy.unavailable],
    [copy.latest, copy[state.status]],
  ];
  const report: ReportSection[] = [
    { title: copy.report, rows: [...rows, [copy.final, piastreText(group.total, format)], ...provenance] },
    ...group.rows.map(({ piece, result }, index): ReportSection => ({
      title: piece.name.trim() || `${copy.item} ${numberText(index + 1, format)}`,
      rows: [[copy.itemType, copy[piece.type]], [copy.karat, karatText(piece.karat, copy, format)],
        [copy.weight, gramsText(result.weight, format)], [copy.pricePerGram, currencyText(rates?.[piece.karat] ?? null, format)],
        [copy.rawValue, piastreText(result.raw, format)], [copy.makingType, copy[piece.method]],
        [copy.makingValue, decimal(piece.making) === null ? "—" : `${piece.making.trim()} ${makingUnit(piece.method)}`],
        [copy.making, piastreText(result.making, format)], [copy.fees, piastreText(result.fees, format)],
        [copy.deductions, piastreText(result.deductions, format)], [copy.final, piastreText(result.total, format)]],
    })),
  ];

  return <div className="aurum-frame" id={engagement ? "collection-calculator" : "jewelry-calculator"}>
    <PageHeading title={engagement ? copy.engagement : copy.jewelry}
      description={engagement ? copy.engagementIntro : copy.jewelryIntro} />
    <div className="aurum-split aurum-jewelry-layout">
      <div className="aurum-form">
        {group.rows.map(({piece, result}, index) => <PieceEditor key={piece.id} piece={piece} result={result}
          index={index} copy={copy} format={format} rate={rates?.[piece.karat] ?? null}
          nameRef={(node) => {
            if (node && focusPiece.current === piece.id) {
              focusPiece.current = null;
              node.focus();
            }
          }}
          change={(update) => save(pieces.map((row) => row.id === piece.id ? {...row, ...update} : row))}
          duplicate={pieces.length < MAX_PIECES ? () => insert({...piece, id: newPieceId()}, index + 1) : undefined}
          remove={() => remove(index)} />)}
        {pieces.length === 0 && <Empty>{copy.emptyItems}</Empty>}
        <div className="aurum-actions">
          <button ref={addButton} className="aurum-button" data-primary="true" type="button" disabled={pieces.length >= MAX_PIECES}
            onClick={() => insert(emptyPiece(newPieceId()), pieces.length)}><Plus size={17} aria-hidden="true" />{copy.add}</button>
          <button className="aurum-button" type="button" onClick={() => save(initialPieces)}><RotateCcw size={16} aria-hidden="true" />{copy.reset}</button>
          {engagement && <button className="aurum-button" type="button" disabled={!pieces.length} onClick={() => save([])}>{copy.clear}</button>}
        </div>
        {engagement && <p className="aurum-disclaimer">{copy.localDraft}</p>}
      </div>
      <Panel title={copy.final} className="aurum-form aurum-jewelry-summary">
        <div className="aurum-price" aria-live="polite"><bdi>{piastreText(group.total, format)}</bdi></div>
        <Breakdown rows={rows} />
        {engagement && <div>
          <h3 className="mb-2 font-semibold">{copy.weightBreakdown}</h3>
          <dl className="aurum-grid aurum-karat-weights">{KARATS.map((k) =>
            <div className="aurum-stat" key={k}><dt>{karatText(k, copy, format)}</dt><dd><bdi>{gramsText(group.byKarat[k], format)}</bdi></dd></div>)}</dl>
        </div>}
        {(!state.quote || missingPrice) && <p className="aurum-warning" role="status">{copy.noRate}</p>}
        <MarketNotice state={state} copy={copy} format={format} />
        <p className="aurum-disclaimer">{copy.chargesNote}</p>
        <ReportControls title={engagement ? copy.engagement : copy.jewelry} sections={report}
          note={copy.chargesNote} copy={copy} format={format} />
      </Panel>
    </div>
    <Disclaimer copy={copy} />
  </div>;
}
