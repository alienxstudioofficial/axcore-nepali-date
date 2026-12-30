import { forwardRef, useId, useImperativeHandle, useRef, useState, type ChangeEvent } from "react";
import { getDefaultLocale } from "@axcore/nepali-date";
import { dayKey, formatSelected, fromAd, fromBs, makeContext, serialOf } from "../adapters";
import { useFormReset } from "../hooks/internal";
import { resolveLabels } from "../labels";
import type { DateInputProps, DateValue } from "../types";
import { cx } from "../utils";
import { parseText } from "../utils/parse-text";

interface Draft {
  readonly text: string;
  /** Day the text belongs to. A value set from outside makes the draft obsolete. */
  readonly key: string;
  readonly message?: string;
  /** Unfinished text is only flagged once the user leaves the field. */
  readonly incomplete?: boolean;
}

export const DateInput = /* @__PURE__ */ forwardRef<HTMLInputElement, DateInputProps>(
  function DateInput(props, forwardedRef) {
    const {
      calendar,
      locale = getDefaultLocale(),
      numberingSystem,
      value: valueProp,
      defaultValue = null,
      onChange,
      onValidityChange,
      format = "YYYY-MM-DD",
      required = false,
      unstyled = false,
      theme = "auto",
      minDate,
      maxDate,
      parseMode = "permissive",
      error,
    } = props;
    const inputRef = useRef<HTMLInputElement>(null);
    useImperativeHandle(forwardedRef, () => inputRef.current as HTMLInputElement);
    const generatedId = useId();
    const id = props.id ?? generatedId;
    const errorId = `${id}-error`;
    const [internalValue, setInternalValue] = useState<DateValue>(defaultValue);
    const value = valueProp !== undefined ? valueProp : internalValue;
    const [draftState, setDraft] = useState<Draft | null>(null);
    const draft = draftState?.key === dayKey(value) ? draftState : null;
    const [left, setLeft] = useState(false);

    useFormReset(inputRef, () => {
      setInternalValue(defaultValue);
      setDraft(null);
    });

    function commit(next: DateValue) {
      if (valueProp === undefined) setInternalValue(next);
      onChange?.(next, next ? makeContext(next, calendar, locale) : null);
    }

    function reject(text: string, message: string, incomplete = false) {
      setDraft({ text, key: dayKey(value), message, incomplete });
      onValidityChange?.(false, message);
    }

    function accept(text: string, next: DateValue) {
      setDraft({ text, key: dayKey(next) });
      onValidityChange?.(true);
      if (next || value) commit(next);
    }

    function handleChange(event: ChangeEvent<HTMLInputElement>) {
      const text = event.target.value;
      const nepali = locale === "ne";
      setLeft(false);
      if (!text.trim()) {
        if (required) reject(text, nepali ? "मिति आवश्यक छ" : "A date is required");
        else accept(text, null);
        return;
      }
      const parsed = parseText(text, calendar, format, parseMode);
      if (parsed.status === "incomplete") {
        reject(text, nepali ? `मिति ${format} ढाँचामा लेख्नुहोस्` : `Enter a date as ${format}`, true);
        return;
      }
      if (parsed.status === "invalid") {
        reject(text, nepali ? resolveLabels(locale, undefined).invalidDate : parsed.message);
        return;
      }
      const next =
        parsed.date.calendar === "BS" ? fromBs(parsed.date.date) : fromAd(parsed.date.date);
      const show = (date: NonNullable<DateValue>) =>
        formatSelected(date, calendar, format, locale, numberingSystem);
      if (minDate && serialOf(next) < serialOf(minDate)) {
        const limit = show(minDate);
        reject(text, nepali ? `मिति ${limit} वा पछिको हुनुपर्छ` : `Date must be ${limit} or later`);
      } else if (maxDate && serialOf(next) > serialOf(maxDate)) {
        const limit = show(maxDate);
        reject(text, nepali ? `मिति ${limit} वा अघिको हुनुपर्छ` : `Date must be ${limit} or earlier`);
      } else {
        accept(text, next);
      }
    }

    function handleBlur() {
      setLeft(true);
      // Valid text settles into the display format once editing ends.
      if (draft && !draft.message) setDraft(null);
      props.onBlur?.();
    }

    const draftMessage = draft?.incomplete && !left ? undefined : draft?.message;
    const visibleError =
      typeof error === "string" && error
        ? error
        : (draftMessage ?? (error ? resolveLabels(locale, undefined).invalidDate : undefined));
    return (
      <div
        className={cx(!unstyled && "axnd-picker axnd-input-wrap", props.className) || undefined}
        style={props.style}
        data-theme={theme}
      >
        <input
          ref={inputRef}
          id={id}
          name={props.name}
          type="text"
          inputMode={/MMM|ddd/.test(format) ? "text" : "numeric"}
          autoComplete="off"
          className={
            cx(!unstyled && "axnd-input", !unstyled && visibleError && "axnd-invalid") || undefined
          }
          value={
            draft
              ? draft.text
              : value
                ? formatSelected(value, calendar, format, locale, numberingSystem)
                : ""
          }
          placeholder={props.placeholder}
          disabled={props.disabled}
          readOnly={props.readOnly}
          required={required}
          aria-label={props.ariaLabel}
          aria-invalid={Boolean(visibleError) || undefined}
          aria-describedby={cx(props.describedBy, visibleError && errorId) || undefined}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {visibleError && (
          <span id={errorId} role="alert" className={unstyled ? undefined : "axnd-error"}>
            {visibleError}
          </span>
        )}
      </div>
    );
  },
);
