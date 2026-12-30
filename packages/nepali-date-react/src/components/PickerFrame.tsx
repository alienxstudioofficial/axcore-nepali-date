import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ForwardedRef,
  type ReactNode,
  type RefObject,
} from "react";
import { getDefaultLocale, type CalendarKind } from "@axcore/nepali-date";
import { clampDate, dayKey, todayDate, viewOf } from "../adapters";
import { usePopoverPosition } from "../hooks/internal";
import { Icon } from "../icons";
import { resolveLabels } from "../labels";
import type { BasePickerProps, CalendarProps, DateValue, ViewMonth } from "../types";
import { cx } from "../utils";

/** Everything the pickers share, regardless of the value they hold. */
export type SharedPickerProps = Omit<BasePickerProps, "value" | "defaultValue" | "onChange">;

export interface PickerState {
  readonly calendar: CalendarKind;
  readonly view: ViewMonth;
  readonly setView: (view: ViewMonth) => void;
  readonly open: boolean;
  readonly setOpen: (open: boolean) => void;
  readonly closeAndFocus: () => void;
  readonly switchCalendar: (calendar: CalendarKind) => void;
  readonly rootRef: RefObject<HTMLDivElement | null>;
  readonly triggerRef: RefObject<HTMLButtonElement | null>;
  readonly popoverRef: RefObject<HTMLDivElement | null>;
}

/** Owns the open state, active calendar and visible month of a picker. */
export function usePickerState(
  props: SharedPickerProps,
  anchor: DateValue,
  forwardedRef: ForwardedRef<HTMLButtonElement>,
): PickerState {
  const { minDate, maxDate, timeZone = "Asia/Kathmandu", onOpenChange, onBlur } = props;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(forwardedRef, () => triggerRef.current as HTMLButtonElement);

  const [calendarState, setCalendarState] = useState<CalendarKind>(props.defaultCalendar ?? "BS");
  const calendar = props.calendar ?? calendarState;

  // A navigated month belongs to one selection: a new value or calendar shows its own month.
  const viewKey = `${calendar}|${dayKey(anchor)}`;
  const [navigated, setNavigated] = useState<{ key: string; view: ViewMonth } | null>(null);
  const view =
    navigated?.key === viewKey
      ? navigated.view
      : viewOf(anchor ?? clampDate(todayDate(timeZone), minDate, maxDate), calendar);

  const interactive = !(props.disabled || props.readOnly || props.loading);
  const [openState, setOpenState] = useState(props.defaultOpen ?? false);
  const open = interactive && (props.open ?? openState);

  function setOpen(next: boolean) {
    if (next === open || (next && !interactive)) return;
    if (next) setNavigated(null);
    setOpenState(next);
    onOpenChange?.(next);
  }

  const handleOutsidePress = useRef<() => void>(() => {});
  useEffect(() => {
    handleOutsidePress.current = () => {
      setOpen(false);
      onBlur?.();
    };
  });
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const popover = popoverRef.current;
      if (popover && event.target === popover) {
        // Presses on the sheet's backdrop are reported on the popover itself.
        const box = popover.getBoundingClientRect();
        const inside =
          event.clientX >= box.left &&
          event.clientX <= box.right &&
          event.clientY >= box.top &&
          event.clientY <= box.bottom;
        if (inside) return;
      } else {
        // A press on the trigger's <label> also clicks the trigger, which toggles the popover.
        const own: (EventTarget | null)[] = [
          rootRef.current,
          ...(triggerRef.current?.labels ?? []),
        ];
        if (event.composedPath().some((target) => own.includes(target))) return;
      }
      handleOutsidePress.current();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  usePopoverPosition(open && !props.unstyled, triggerRef, popoverRef);

  return {
    calendar,
    view,
    setView: (next) => setNavigated({ key: viewKey, view: next }),
    open,
    setOpen,
    closeAndFocus: () => {
      setOpen(false);
      triggerRef.current?.focus();
    },
    switchCalendar: (next) => {
      if (next === calendar) return;
      setCalendarState(next);
      props.onCalendarChange?.(next);
    },
    rootRef,
    triggerRef,
    popoverRef,
  };
}

/** Calendar props that pass straight through from a picker. */
export function calendarProps(
  props: SharedPickerProps,
  picker: PickerState,
): CalendarProps & { calendar: CalendarKind } {
  // Root overrides belong to the picker's own root, not to the calendar inside it.
  const { root: _rootClass, ...classNames } = props.classNames ?? {};
  const { root: _rootStyle, ...styles } = props.styles ?? {};
  return {
    calendar: picker.calendar,
    month: picker.view,
    onMonthChange: picker.setView,
    autoFocus: true,
    classNames,
    styles,
    clearable: props.clearable ?? true,
    locale: props.locale,
    numberingSystem: props.numberingSystem,
    weekStartsOn: props.weekStartsOn,
    unstyled: props.unstyled,
    showSecondaryDate: props.showSecondaryDate,
    minDate: props.minDate,
    maxDate: props.maxDate,
    disabledDates: props.disabledDates,
    disabledWeekdays: props.disabledWeekdays,
    isDateDisabled: props.isDateDisabled,
    renderDay: props.renderDay,
    renderHeader: props.renderHeader,
    renderFooter: props.renderFooter,
    renderIcon: props.renderIcon,
    labels: props.labels,
    timeZone: props.timeZone,
    theme: props.theme,
  };
}

interface PickerFrameProps {
  readonly props: SharedPickerProps;
  readonly picker: PickerState;
  readonly variant?: "range";
  readonly text: string;
  readonly hasValue: boolean;
  /** Serialized value for native forms. */
  readonly formValue: string;
  readonly triggerLabel: string;
  readonly clearLabel: string;
  readonly dialogLabel: string;
  readonly errorMessage: string | undefined;
  readonly onClear: () => void;
  readonly children: ReactNode;
}

const VISUALLY_HIDDEN = {
  position: "absolute",
  bottom: 0,
  left: "50%",
  width: 1,
  height: 1,
  padding: 0,
  border: 0,
  opacity: 0,
  pointerEvents: "none",
} as const;

export function PickerFrame({
  props,
  picker,
  variant,
  text,
  hasValue,
  formValue,
  triggerLabel,
  clearLabel,
  dialogLabel,
  errorMessage,
  onClear,
  children,
}: PickerFrameProps) {
  const {
    locale = getDefaultLocale(),
    unstyled = false,
    size = "md",
    theme = "auto",
    clearable = true,
    disabled = false,
    readOnly = false,
    loading = false,
    required = false,
    classNames,
    styles,
    name,
    renderIcon,
  } = props;
  const { calendar, open, setOpen, rootRef, triggerRef, popoverRef } = picker;
  const generatedId = useId();
  const id = props.id ?? generatedId;
  const popoverId = `${id}-calendar`;
  const errorId = `${id}-error`;
  const valueId = `${id}-value`;
  const labels = resolveLabels(locale, props.labels);
  // An aria-label would silence a <label htmlFor> supplied by the page.
  const [hasLabel, setHasLabel] = useState(false);
  useEffect(() => {
    setHasLabel(Boolean(triggerRef.current?.labels.length));
  }, [triggerRef]);
  const classFor = (key: keyof NonNullable<typeof classNames>) =>
    cx(unstyled ? undefined : `axnd-${key}`, classNames?.[key]) || undefined;
  const showClear = clearable && hasValue && !disabled && !readOnly && !loading;

  return (
    <div
      ref={rootRef}
      className={cx(
        !unstyled && "axnd-picker",
        !unstyled && variant && `axnd-${variant}`,
        !unstyled && size !== "md" && `axnd-size-${size}`,
        classNames?.root,
        props.className,
      )}
      style={{ ...styles?.root, ...props.style }}
      data-theme={theme}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        event.preventDefault();
        event.stopPropagation();
        picker.closeAndFocus();
      }}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next && event.currentTarget.contains(next)) return;
        // Without a next target the window lost focus or a press landed on inert content.
        if (next) setOpen(false);
        if (next || !open) props.onBlur?.();
      }}
    >
      <div
        className={classFor("control")}
        style={{ position: "relative", ...styles?.control }}
        data-clearable={showClear || undefined}
      >
        <button
          ref={triggerRef}
          id={id}
          type="button"
          className={classFor("trigger")}
          style={styles?.trigger}
          disabled={disabled || loading}
          aria-disabled={readOnly || undefined}
          aria-busy={loading || undefined}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popoverId : undefined}
          aria-label={props.ariaLabel ?? (hasLabel ? undefined : triggerLabel)}
          aria-invalid={Boolean(errorMessage) || undefined}
          aria-describedby={cx(valueId, props.describedBy, errorMessage && errorId)}
          data-placeholder={!hasValue || undefined}
          data-readonly={readOnly || undefined}
          onClick={() => setOpen(!open)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" || open) return;
            event.preventDefault();
            setOpen(true);
          }}
        >
          <span id={valueId}>{text}</span>
          <span
            aria-hidden="true"
            className={unstyled ? undefined : cx("axnd-icon", loading && "axnd-spinner")}
          >
            {loading
              ? unstyled
                ? "…"
                : null
              : (renderIcon?.("calendar") ?? <Icon name="calendar" />)}
          </span>
        </button>
        {showClear && (
          <button
            type="button"
            className={classFor("clear")}
            style={styles?.clear}
            aria-label={clearLabel}
            onClick={onClear}
          >
            {renderIcon?.("clear") ?? <Icon name="clear" />}
          </button>
        )}
        {required && !readOnly ? (
          // Browsers skip validation for hidden inputs, so `required` needs a real one.
          <input
            aria-hidden="true"
            tabIndex={-1}
            autoComplete="off"
            required
            name={name}
            disabled={disabled}
            value={formValue}
            style={VISUALLY_HIDDEN}
            onChange={() => {}}
            onFocus={() => triggerRef.current?.focus()}
          />
        ) : (
          name && <input type="hidden" name={name} value={formValue} disabled={disabled} />
        )}
      </div>
      {errorMessage && (
        <span id={errorId} role="alert" className={classFor("error")} style={styles?.error}>
          {errorMessage}
        </span>
      )}
      {open && (
        <div
          ref={popoverRef}
          id={popoverId}
          role="dialog"
          // Safari does not focus clicked buttons; this keeps focus, and Escape, inside.
          tabIndex={-1}
          aria-label={dialogLabel}
          className={classFor("popover")}
          style={styles?.popover}
        >
          {props.showCalendarSwitcher && (
            <div
              role="group"
              aria-label={labels.calendarSystem}
              className={classFor("switcher")}
              style={styles?.switcher}
            >
              {(["BS", "AD"] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  aria-pressed={calendar === kind}
                  className={
                    cx(
                      classFor("switcherButton"),
                      !unstyled && calendar === kind && "axnd-active",
                    ) || undefined
                  }
                  style={styles?.switcherButton}
                  onClick={() => picker.switchCalendar(kind)}
                >
                  {kind === "BS" ? labels.bs : labels.ad}
                </button>
              ))}
            </div>
          )}
          {children}
        </div>
      )}
    </div>
  );
}
