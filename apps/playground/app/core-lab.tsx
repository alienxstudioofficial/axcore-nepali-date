"use client";

import { useState } from "react";
import {
  addDays,
  addMonths,
  adToBs,
  adToTimestamp,
  bsToAd,
  compareDates,
  daysBetween,
  formatAd,
  formatBs,
  getWeekday,
  parseAdDate,
  parseBsDate,
  parseDate,
  subtractDays,
  timestampToAd,
  toNepaliNumerals,
  type BikramSambatDate,
} from "@axcore/nepali-date";
import { SectionTitle } from "./example";

function iso(date: { year: number; month: number; day: number }): string {
  return `${date.year}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

const arithmeticStart: BikramSambatDate = { year: 2083, month: 9, day: 2 };
const comparisonStart = { calendar: "BS" as const, date: arithmeticStart };
const comparisonEnd = { calendar: "AD" as const, date: { year: 2026, month: 12, day: 22 } };
const zoneInstant = adToTimestamp(
  { year: 2026, month: 12, day: 17 },
  { timeZone: "Asia/Kathmandu", hour: 9 },
);

export function CoreLab() {
  const [bsText, setBsText] = useState("2083-09-02");
  const [adText, setAdText] = useState("2026-12-17");
  const [numerals, setNumerals] = useState("2083-09-02 / Rs 1250.50");

  let bsResult: BikramSambatDate | null = null;
  try {
    bsResult = parseBsDate(bsText);
  } catch {
    // The input is intentionally live; invalid intermediate text keeps its last valid result.
  }
  const adResult = bsResult ? bsToAd(bsResult) : null;

  function changeBs(value: string) {
    setBsText(value);
    try {
      setAdText(iso(bsToAd(value)));
    } catch {
      // Let the user finish typing without replacing the other calendar with a guess.
    }
  }

  function changeAd(value: string) {
    setAdText(value);
    try {
      setBsText(iso(adToBs(value)));
    } catch {
      // See changeBs: malformed intermediate text is not a conversion error in the form.
    }
  }

  return (
    <>
      <section className="panel converter" id="converter">
        <SectionTitle title="Convert either way">
          The framework-free engine behind every picker. Edit either field.
        </SectionTitle>
        <div className="conversion-grid">
          <label>
            <span>Bikram Sambat</span>
            <input
              value={bsText}
              onChange={(event) => changeBs(event.target.value)}
              aria-label="Bikram Sambat date"
            />
          </label>
          <span className="swap" aria-hidden="true">
            ⇄
          </span>
          <label>
            <span>Gregorian</span>
            <input
              value={adText}
              onChange={(event) => changeAd(event.target.value)}
              aria-label="Gregorian date"
            />
          </label>
        </div>
        {bsResult && adResult ? (
          <div className="facts" aria-live="polite">
            <div>
              <small>Nepali · locale ne</small>
              <strong lang="ne">
                {formatBs(bsResult, "dddd, DD MMMM YYYY", { locale: "ne" })}
              </strong>
            </div>
            <div>
              <small>English · locale en</small>
              <strong>{formatBs(bsResult, "dddd, DD MMMM YYYY", { locale: "en" })}</strong>
            </div>
            <div>
              <small>Gregorian · AD</small>
              <strong>{formatAd(adResult, "MMMM DD, YYYY", { locale: "en" })}</strong>
            </div>
            <div>
              <small>Devanagari numerals</small>
              <strong>
                {toNepaliNumerals(bsResult.year)}-
                {toNepaliNumerals(String(bsResult.month).padStart(2, "0"))}-
                {toNepaliNumerals(String(bsResult.day).padStart(2, "0"))}
              </strong>
            </div>
          </div>
        ) : (
          <p className="inline-error" role="alert">
            Enter a supported date: BS 1975–2090 or AD Apr 1918–Apr 2034.
          </p>
        )}
      </section>

      <section className="core-lab" aria-label="Core utility examples">
        <article className="panel mini-panel">
          <h3>Arithmetic</h3>
          <code>addDays(2083-09-02, 5)</code>
          <output>{iso(addDays(arithmeticStart, 5))}</output>
          <code>getWeekday(2083-09-02)</code>
          <output>{getWeekday(comparisonStart)} (Thursday)</output>
          <code>addMonths(2083-09-02, 2)</code>
          <output>{iso(addMonths(arithmeticStart, 2))}</output>
          <code>subtractDays(result, 1)</code>
          <output>{iso(subtractDays(addDays(arithmeticStart, 5), 1))}</output>
          <small>Month steps clamp to the last day when a month is shorter.</small>
        </article>
        <article className="panel mini-panel">
          <h3>Parsing</h3>
          <code>parseBsDate("२०८३/०९/०२")</code>
          <output>{iso(parseBsDate("२०८३/०९/०२"))}</output>
          <code>parseAdDate("2026.12.17")</code>
          <output>{iso(parseAdDate("2026.12.17"))}</output>
          <code>parseDate("2026-12-17", &#123; calendar: &#125;)</code>
          <output>{parseDate("2026-12-17", { calendar: "AD" }).calendar} / tagged input</output>
          <small>Ambiguous text without a calendar throws instead of guessing.</small>
        </article>
        <article className="panel mini-panel">
          <h3>Comparison and time zones</h3>
          <code>compareDates(BS 2083-09-02, AD 2026-12-22)</code>
          <output>{compareDates(comparisonStart, comparisonEnd)}</output>
          <code>daysBetween(BS, AD)</code>
          <output>{daysBetween(comparisonStart, comparisonEnd)} days</output>
          <code>timestampToAd(zoneInstant, "Asia/Kathmandu")</code>
          <output>{iso(timestampToAd(zoneInstant, "Asia/Kathmandu"))}</output>
          <small>Timestamps require an explicit IANA zone; BS/AD values stay date-only.</small>
        </article>
        <article className="panel mini-panel">
          <h3>Numerals</h3>
          <label>
            <span>Mixed text and punctuation</span>
            <input value={numerals} onChange={(event) => setNumerals(event.target.value)} />
          </label>
          <output>{toNepaliNumerals(numerals)}</output>
          <small>
            Only digits change. Script, signs, decimals and unrelated characters remain intact.
          </small>
        </article>
      </section>
    </>
  );
}
