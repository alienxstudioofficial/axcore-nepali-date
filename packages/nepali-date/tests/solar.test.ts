import { expect, it } from "vitest";
import { LAST_OFFICIAL_BS_YEAR, MIN_BS_YEAR, bsToAd } from "../src";

// A BS month starts when the sun enters the next zodiac sign. This is the Surya Siddhanta sun,
// so it checks the calendar table without relying on another copy of the same table.
const KALI_EPOCH = 588465.5; // Julian day
const YEAR = 1577917828 / 4320000;
const rad = Math.PI / 180;

function solarLongitude(julianDay: number): number {
  const mean = ((julianDay - KALI_EPOCH) / YEAR) * 360;
  const sine = Math.sin((77.28 - mean) * rad);
  const epicycle = (14 - Math.abs(sine) / 3) / 360;
  return mean + Math.asin(epicycle * sine) / rad;
}

/** Days from `julianDay` to the nearest moment the sun reaches `target` degrees. */
function daysUntilSun(target: number, julianDay: number): number {
  let time = julianDay;
  for (let step = 0; step < 30; step++) {
    const gap = (((solarLongitude(time) - target + 180) % 360) + 360) % 360;
    time -= ((gap - 180) * YEAR) / 360;
  }
  return time - julianDay;
}

it.each(Array.from({ length: 12 }, (_, index) => index + 1))(
  "month %i starts on the solar date in every published year",
  (month) => {
    const offsets: number[] = [];
    for (let year = MIN_BS_YEAR; year <= LAST_OFFICIAL_BS_YEAR; year++) {
      const ad = bsToAd({ year, month, day: 1 });
      const julianDay = Date.UTC(ad.year, ad.month - 1, ad.day) / 86_400_000 + 2440587.5;
      offsets.push(daysUntilSun((month - 1) * 30, julianDay));
    }
    // One cutoff time per month explains every year only if all offsets fit inside a single day.
    expect(Math.max(...offsets) - Math.min(...offsets)).toBeLessThan(1);
  },
);
