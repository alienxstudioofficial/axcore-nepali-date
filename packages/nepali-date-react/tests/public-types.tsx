// Compiled by `pnpm typecheck`, never run: it pins what the public types accept and reject.
import { useState } from "react";
import { NepaliDate, addDays, adToBs, formatBs, fromNow } from "@axcore/nepali-date";
import {
  DateInput,
  DateRangePicker,
  DualDatePicker,
  NepaliDatePicker,
  type DateRange,
  type SelectedDate,
} from "../src";

interface FieldProps {
  value?: SelectedDate | null;
  min?: SelectedDate;
  error?: string;
  disabled?: boolean;
  locale?: "en" | "ne";
  onBlur?: () => void;
  className?: string;
}

/** Wrappers forward optional props as they are, which `exactOptionalPropertyTypes` makes strict. */
export function Field(props: FieldProps) {
  const [date, setDate] = useState<SelectedDate | null>(null);
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  return (
    <>
      <NepaliDatePicker
        value={date}
        onChange={setDate}
        minDate={props.min}
        error={props.error}
        disabled={props.disabled}
        onBlur={props.onBlur}
        classNames={{ trigger: props.className }}
      />
      <DualDatePicker value={props.value} locale={props.locale} />
      <DateRangePicker value={range} onChange={setRange} minDate={props.min} />
      <DateInput calendar="BS" value={date} onChange={setDate} error={props.error} />
      {/* @ts-expect-error A Nepali picker has a fixed calendar. */}
      <NepaliDatePicker calendar="AD" />
    </>
  );
}

export function core(locale?: "en" | "ne", now?: Date) {
  const bs = addDays(adToBs("2026-12-17"), 1);
  // @ts-expect-error Dates are read-only.
  bs.year = 2080;
  // @ts-expect-error The Nepali locale is "ne".
  formatBs(bs, "D", { locale: "np" });
  // @ts-expect-error A time zone is required.
  NepaliDate.today();
  return [formatBs(bs, "D", { locale }), fromNow(bs, "UTC", { calendar: "BS", locale, now })];
}
