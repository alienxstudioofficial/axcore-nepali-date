import { forwardRef, useState } from "react";
import { getDefaultLocale } from "@axcore/nepali-date";
import { formatSelected, makeContext } from "../adapters";
import { useFormReset } from "../hooks/internal";
import { resolveLabels } from "../labels";
import type { BasePickerProps, DateValue } from "../types";
import { Calendar } from "./Calendar";
import { PickerFrame, calendarProps, usePickerState } from "./PickerFrame";

/** Popover date picker. The ref points at the trigger button. */
export const DatePicker = /* @__PURE__ */ forwardRef<HTMLButtonElement, BasePickerProps>(
  function DatePicker(props, forwardedRef) {
    const {
      locale = getDefaultLocale(),
      numberingSystem,
      value: valueProp,
      defaultValue = null,
      onChange,
      error = false,
      displayFormat = "DD MMMM YYYY",
    } = props;
    const [internalValue, setInternalValue] = useState<DateValue>(defaultValue);
    const value = valueProp !== undefined ? valueProp : internalValue;
    const picker = usePickerState(props, value, forwardedRef);
    const { calendar } = picker;
    const labels = resolveLabels(locale, props.labels);
    const triggerLabel = locale === "ne" ? "मिति छान्नुहोस्" : "Select date";

    useFormReset(picker.triggerRef, () => setInternalValue(defaultValue));

    function commit(next: DateValue) {
      if (valueProp === undefined) setInternalValue(next);
      onChange?.(next, next ? makeContext(next, calendar, locale) : null);
    }

    function clear() {
      commit(null);
      props.onClear?.();
      picker.closeAndFocus();
    }

    return (
      <PickerFrame
        props={props}
        picker={picker}
        text={
          value
            ? formatSelected(value, calendar, displayFormat, locale, numberingSystem)
            : (props.placeholder ?? triggerLabel)
        }
        hasValue={value !== null}
        formValue={value ? formatSelected(value, calendar, "YYYY-MM-DD", "en", "latn") : ""}
        triggerLabel={triggerLabel}
        clearLabel={labels.clearDate}
        dialogLabel={locale === "ne" ? "क्यालेन्डर" : "Calendar"}
        errorMessage={
          typeof error === "string" ? error || undefined : error ? labels.invalidDate : undefined
        }
        onClear={clear}
      >
        <Calendar
          {...calendarProps(props, picker)}
          value={value ?? undefined}
          onSelect={(next) => {
            commit(next);
            picker.closeAndFocus();
          }}
          onClear={clear}
        />
      </PickerFrame>
    );
  },
);
