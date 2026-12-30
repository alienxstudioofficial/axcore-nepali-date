import { forwardRef, type ReactElement } from "react";
import { DatePicker } from "./DatePicker";
import { Calendar } from "./Calendar";
import type {
  CalendarProps,
  DualDatePickerProps,
  EnglishDatePickerProps,
  NepaliDatePickerProps,
} from "../types";

export const NepaliDatePicker = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  NepaliDatePickerProps
>(function NepaliDatePicker(props, ref) {
  return <DatePicker {...props} ref={ref} calendar="BS" showCalendarSwitcher={false} />;
});

export const EnglishDatePicker = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  EnglishDatePickerProps
>(function EnglishDatePicker(props, ref) {
  return <DatePicker {...props} ref={ref} calendar="AD" showCalendarSwitcher={false} />;
});

export const DualDatePicker = /* @__PURE__ */ forwardRef<HTMLButtonElement, DualDatePickerProps>(
  function DualDatePicker(props, ref) {
    return (
      <DatePicker {...props} ref={ref} showCalendarSwitcher={props.showCalendarSwitcher ?? true} />
    );
  },
);

export function NepaliCalendar(props: Omit<CalendarProps, "calendar">): ReactElement {
  return <Calendar {...props} calendar="BS" />;
}
