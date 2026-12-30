import { useCallback, useMemo, useState } from "react";
import {
  NepaliDate,
  formatAd,
  formatBs,
  type AdInput,
  type BsInput,
  type CalendarKind,
  type FormatOptions,
} from "@axcore/nepali-date";
import { clampView, fromAd, fromBs, shiftMonth, todayDate, viewOf } from "../adapters";
import type { DateRange, SelectedDate, ViewMonth } from "../types";

export function useNepaliDate(initial: BsInput | null = null) {
  const [date, setDateState] = useState<NepaliDate | null>(() =>
    initial === null ? null : NepaliDate.fromBS(initial),
  );
  const setDate = useCallback(
    (value: BsInput | null) => setDateState(value === null ? null : NepaliDate.fromBS(value)),
    [],
  );
  return [date, setDate] as const;
}

export function useGregorianDate(initial: AdInput | null = null) {
  const [date, setDateState] = useState<NepaliDate | null>(() =>
    initial === null ? null : NepaliDate.fromAD(initial),
  );
  const setDate = useCallback(
    (value: AdInput | null) => setDateState(value === null ? null : NepaliDate.fromAD(value)),
    [],
  );
  return [date, setDate] as const;
}

export function useDateConversion(
  input: BsInput | AdInput | null,
  calendar: CalendarKind,
): SelectedDate | null {
  return useMemo(() => {
    if (input === null) return null;
    const date =
      typeof input === "string"
        ? NepaliDate.parse(input, { calendar })
        : calendar === "BS"
          ? NepaliDate.fromBS(input)
          : NepaliDate.fromAD(input);
    return calendar === "BS" ? fromBs(date.bs) : fromAd(date.ad);
  }, [input, calendar]);
}

export function useCalendar(calendar: CalendarKind, initialView?: ViewMonth) {
  const [view, setViewState] = useState<ViewMonth>(() =>
    clampView(initialView ?? viewOf(todayDate("Asia/Kathmandu"), calendar), calendar),
  );
  const setView = useCallback(
    (next: ViewMonth) => setViewState(clampView(next, calendar)),
    [calendar],
  );
  const moveMonth = useCallback(
    (amount: number) =>
      setViewState((current) => clampView(shiftMonth(current, calendar, amount), calendar)),
    [calendar],
  );
  const moveYear = useCallback(
    (amount: number) =>
      setViewState((current) =>
        clampView({ year: current.year + amount, month: current.month }, calendar),
      ),
    [calendar],
  );
  const goToToday = useCallback(
    () => setViewState(viewOf(todayDate("Asia/Kathmandu"), calendar)),
    [calendar],
  );
  return useMemo(
    () => ({
      view,
      setView,
      previousMonth: () => moveMonth(-1),
      nextMonth: () => moveMonth(1),
      previousYear: () => moveYear(-1),
      nextYear: () => moveYear(1),
      goToToday,
    }),
    [view, setView, moveMonth, moveYear, goToToday],
  );
}

export function useDateRange(initial: DateRange = { start: null, end: null }) {
  const [range, setRange] = useState<DateRange>(initial);
  const clear = useCallback(() => setRange({ start: null, end: null }), []);
  return [range, setRange, clear] as const;
}

export function useDateFormatter(
  value: SelectedDate | null,
  calendar: CalendarKind,
  pattern = "DD MMMM YYYY",
  options: FormatOptions = {},
): string {
  const { locale, numberingSystem } = options;
  return useMemo(() => {
    if (!value) return "";
    const resolved: FormatOptions = {
      ...(locale ? { locale } : {}),
      ...(numberingSystem ? { numberingSystem } : {}),
    };
    return calendar === "BS"
      ? formatBs(value.bs, pattern, resolved)
      : formatAd(value.ad, pattern, resolved);
  }, [value, calendar, pattern, locale, numberingSystem]);
}
