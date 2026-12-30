"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { addDays } from "@axcore/nepali-date";
import {
  Calendar,
  DateInput,
  DateRangePicker,
  DatePicker,
  DualDatePicker,
  EnglishDatePicker,
  NepaliCalendar,
  NepaliDatePicker,
  fromAd,
  fromBs,
  useCalendar,
  useDateConversion,
  useDateFormatter,
  useDateRange,
  useGregorianDate,
  useNepaliDate,
  type DateRange,
  type LocaleCode,
  type PickerTheme,
  type SelectedDate,
} from "@axcore/nepali-date-react";
import { Example, SectionTitle } from "./example";

const DEFAULT_DATE = fromBs({ year: 2083, month: 9, day: 2 });

function addSixDays(date: SelectedDate): SelectedDate {
  const end = addDays(date.toCalendar("BS"), 6);
  return end.calendar === "BS" ? fromBs(end.date) : fromAd(end.date);
}

function iso(date: { year: number; month: number; day: number }): string {
  return [date.year, date.month, date.day].map((part) => String(part).padStart(2, "0")).join("-");
}

function DateInputExample({ locale, theme }: { locale: LocaleCode; theme: PickerTheme }) {
  const [value, setValue] = useState<SelectedDate | null>(fromBs({ year: 2083, month: 9, day: 2 }));
  const [valid, setValid] = useState(true);
  return (
    <div className="stack">
      <DateInput
        calendar="BS"
        name="deliveryDate"
        value={value}
        locale={locale}
        theme={theme}
        ariaLabel="Delivery date"
        required
        onChange={setValue}
        onValidityChange={setValid}
      />
      <output>
        <small>{valid ? "Native input · valid" : "Native input · invalid"}</small>
        <strong>{value ? iso(value.bs) : "No date"}</strong>
      </output>
    </div>
  );
}

function HooksExample({ selected, locale }: { selected: SelectedDate; locale: LocaleCode }) {
  const [nepaliDate, setNepaliDate] = useNepaliDate({ year: 2083, month: 9, day: 2 });
  const [gregorianDate, setGregorianDate] = useGregorianDate("2026-12-17");
  const converted = useDateConversion("2083-09-02", "BS");
  const calendar = useCalendar("BS", { year: 2083, month: 9 });
  const [range, setRange, clearRange] = useDateRange({ start: selected, end: null });
  const formatted = useDateFormatter(converted, "BS", "dddd, DD MMMM YYYY", { locale });
  return (
    <div className="hook-grid">
      <div>
        <small>useNepaliDate</small>
        <strong>{nepaliDate?.format("DD MMMM YYYY", { locale }) ?? "null"}</strong>
        <button type="button" onClick={() => setNepaliDate(nepaliDate?.addDays(1).toBS() ?? null)}>
          Next day
        </button>
      </div>
      <div>
        <small>useGregorianDate</small>
        <strong>{gregorianDate?.toISOString("AD") ?? "null"}</strong>
        <button
          type="button"
          onClick={() => setGregorianDate(gregorianDate?.addDays(1).toAD() ?? null)}
        >
          Next day
        </button>
      </div>
      <div>
        <small>useDateConversion</small>
        <strong>{converted ? `${converted.bs.year} ↔ ${converted.ad.year}` : "null"}</strong>
      </div>
      <div>
        <small>useCalendar</small>
        <strong>
          {calendar.view.year}-{String(calendar.view.month).padStart(2, "0")}
        </strong>
        <button type="button" onClick={calendar.nextMonth}>
          Next month
        </button>
      </div>
      <div>
        <small>useDateRange</small>
        <strong>
          {range.start?.bs.day ?? "—"} → {range.end?.bs.day ?? "…"}
        </strong>
        <button
          type="button"
          onClick={() => {
            if (!range.start) return;
            setRange({ ...range, end: addSixDays(range.start) });
          }}
        >
          Finish range
        </button>
        <button type="button" onClick={clearRange}>
          Reset
        </button>
      </div>
      <div>
        <small>useDateFormatter</small>
        <strong>{formatted}</strong>
      </div>
    </div>
  );
}

function CustomCalendarExample({
  selected,
  onSelect,
  theme,
}: {
  selected: SelectedDate;
  theme: PickerTheme;
  onSelect: (value: SelectedDate) => void;
}) {
  return (
    <Calendar
      calendar="BS"
      value={selected}
      onSelect={onSelect}
      locale="en"
      theme={theme}
      weekStartsOn={1}
      disabledWeekdays={[6]}
      renderHeader={(controls) => (
        <div className="custom-calendar-header">
          <button
            type="button"
            onClick={controls.onPreviousMonth}
            aria-label="Previous custom month"
          >
            ←
          </button>
          <strong>
            {controls.view.year} / {String(controls.view.month).padStart(2, "0")}
          </strong>
          <button type="button" onClick={controls.onNextMonth} aria-label="Next custom month">
            →
          </button>
        </div>
      )}
      renderDay={(day, context) => (
        <span className={context.disabled ? "custom-disabled" : undefined}>
          {day.bs.day}
          {context.selected ? " •" : ""}
        </span>
      )}
      renderFooter={(controls) => (
        <button type="button" className="plain-button" onClick={controls.onToday}>
          Jump to today
        </button>
      )}
    />
  );
}

function HeadlessExample() {
  return (
    <NepaliDatePicker
      unstyled
      defaultValue={fromBs({ year: 2083, month: 9, day: 2 })}
      displayFormat="D MMMM"
      clearable={false}
      className="ticket"
      classNames={{
        trigger: "ticket-trigger",
        popover: "ticket-popover",
        day: "ticket-day",
        selected: "ticket-selected",
        today: "ticket-today",
      }}
      renderIcon={(name) => (name === "calendar" ? "▾" : null)}
      renderHeader={({ view, onPreviousMonth, onNextMonth }) => (
        <div className="ticket-header">
          <button type="button" aria-label="Previous month" onClick={onPreviousMonth}>
            ←
          </button>
          <strong>
            {view.year} / {String(view.month).padStart(2, "0")}
          </strong>
          <button type="button" aria-label="Next month" onClick={onNextMonth}>
            →
          </button>
        </div>
      )}
      renderFooter={({ onToday }) => (
        <button type="button" className="ticket-today-button" onClick={onToday}>
          Today
        </button>
      )}
    />
  );
}

function OpenExample({ locale, theme }: { locale: LocaleCode; theme: PickerTheme }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="stack">
      <NepaliDatePicker open={open} onOpenChange={setOpen} locale={locale} theme={theme} />
      <button type="button" className="plain-button" onClick={() => setOpen(true)}>
        Schedule a visit
      </button>
    </div>
  );
}

function FormExample({ locale, theme }: { locale: LocaleCode; theme: PickerTheme }) {
  const [submitted, setSubmitted] = useState<string | null>(null);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitted(JSON.stringify(Object.fromEntries(data), null, 2));
  }
  return (
    <div className="form-demo">
      <form onSubmit={submit} onReset={() => setSubmitted(null)}>
        <div className="field">
          <label htmlFor="delivery">Delivery date (required)</label>
          <DualDatePicker id="delivery" name="delivery" required locale={locale} theme={theme} />
        </div>
        <div className="field">
          <label htmlFor="leave">Leave period</label>
          <DateRangePicker id="leave" name="leave" locale={locale} theme={theme} />
        </div>
        <div className="field">
          <label htmlFor="issued">Issue date, typed</label>
          <DateInput
            id="issued"
            name="issued"
            calendar="BS"
            placeholder="2083-09-02"
            locale={locale}
            theme={theme}
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="primary-button">
            Submit
          </button>
          <button type="reset" className="plain-button">
            Reset
          </button>
        </div>
      </form>
      <output aria-label="Submitted form data">
        <small>What the server receives</small>
        <pre>{submitted ?? "Submit the form to see its data."}</pre>
      </output>
    </div>
  );
}

const ACCENTS = [
  { name: "Default", primary: null, onPrimary: null },
  { name: "Blue", primary: "light-dark(#1d4ed8, #93b4ff)", onPrimary: "light-dark(#fff, #0b1b45)" },
  {
    name: "Green",
    primary: "light-dark(#15703d, #7ddba0)",
    onPrimary: "light-dark(#fff, #06331a)",
  },
  {
    name: "Violet",
    primary: "light-dark(#6d28d9, #c4a7ff)",
    onPrimary: "light-dark(#fff, #2a0d5e)",
  },
] as const;
const RADII = [
  { name: "Square", value: "0px" },
  { name: "Soft", value: "14px" },
  { name: "Round", value: "28px" },
] as const;

function ThemingExample({ locale, theme }: { locale: LocaleCode; theme: PickerTheme }) {
  const [accent, setAccent] = useState<(typeof ACCENTS)[number]>(ACCENTS[1]);
  const [radius, setRadius] = useState<(typeof RADII)[number]>(RADII[1]);
  const variables = {
    ...(accent.primary
      ? { "--axnd-primary": accent.primary, "--axnd-primary-fg": accent.onPrimary }
      : {}),
    "--axnd-radius": radius.value,
  };
  const code = `:root {\n${Object.entries(variables)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n")}\n}`;
  return (
    <Example
      title="Two variables, a new look"
      description="The range tint, today ring and focus ring all follow the accent."
      code={code}
    >
      <div className="theming-demo">
        <div className="stack">
          <fieldset>
            <legend>Accent</legend>
            {ACCENTS.map((option) => (
              <label key={option.name}>
                <input
                  type="radio"
                  name="accent"
                  checked={option === accent}
                  onChange={() => setAccent(option)}
                />
                {option.name}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Corners</legend>
            {RADII.map((option) => (
              <label key={option.name}>
                <input
                  type="radio"
                  name="radius"
                  checked={option === radius}
                  onChange={() => setRadius(option)}
                />
                {option.name}
              </label>
            ))}
          </fieldset>
        </div>
        <div className="theming-preview" style={variables as CSSProperties}>
          <Calendar
            calendar="BS"
            rangeStart={fromBs({ year: 2083, month: 9, day: 8 })}
            rangeEnd={fromBs({ year: 2083, month: 9, day: 17 })}
            locale={locale}
            theme={theme}
          />
        </div>
      </div>
    </Example>
  );
}

export function ComponentShowcase({
  selected,
  onSelectedChange,
  locale,
  theme,
}: {
  selected: SelectedDate;
  onSelectedChange: (value: SelectedDate) => void;
  locale: LocaleCode;
  theme: PickerTheme;
}) {
  const [range, setRange] = useState<DateRange>({
    start: selected,
    end: addSixDays(selected),
  });
  const [days, setDays] = useState<number | null>(7);
  const [nights, setNights] = useState<number | null>(null);
  const shared = { locale, theme };

  return (
    <>
      <section className="panel" id="picker">
        <SectionTitle title="Pick a date">
          One component for each calendar, or both in one. Click a month title to jump to any year.
        </SectionTitle>
        <div className="example-grid">
          <Example
            title="DualDatePicker"
            description="Switch between BS and AD. The selected day never changes."
            code={`const [date, setDate] = useState<SelectedDate | null>(null);

<DualDatePicker value={date} onChange={setDate} />`}
          >
            <div className="stack">
              <DualDatePicker
                {...shared}
                value={selected}
                clearable={false}
                onChange={(value) => {
                  if (value) onSelectedChange(value);
                }}
              />
              <output>
                <small>Same day in AD</small>
                <strong>{iso(selected.ad)}</strong>
              </output>
            </div>
          </Example>
          <Example
            title="NepaliDatePicker"
            description="BS only, with the AD day in each cell and Saturdays off."
            code={`<NepaliDatePicker
  locale="ne"
  showSecondaryDate
  disabledWeekdays={[6]}
/>`}
          >
            <NepaliDatePicker
              {...shared}
              defaultValue={DEFAULT_DATE}
              showSecondaryDate
              disabledWeekdays={[6]}
            />
          </Example>
          <Example
            title="EnglishDatePicker"
            description="AD only. The callback still gives you both calendars."
            code={`<EnglishDatePicker
  onChange={(value, context) => {
    console.log(context?.formattedAd, context?.formattedBs);
  }}
/>`}
          >
            <EnglishDatePicker theme={theme} defaultValue={DEFAULT_DATE} />
          </Example>
          <Example
            title="DatePicker"
            description="The base component: choose the calendar, size and format."
            code={`<DatePicker
  calendar="AD"
  size="lg"
  displayFormat="ddd, D MMM YYYY"
  weekStartsOn={1}
/>`}
          >
            <DatePicker
              theme={theme}
              calendar="AD"
              defaultValue={DEFAULT_DATE}
              size="lg"
              displayFormat="ddd, D MMM YYYY"
              weekStartsOn={1}
            />
          </Example>
          <Example
            title="DateInput"
            description="Type 2083-9-2, 20830902 or २०८३-०९-०२. It tidies up when you leave."
            code={`<DateInput
  calendar="BS"
  required
  onChange={setDate}
  onValidityChange={(valid, message) => report(valid, message)}
/>`}
          >
            <DateInputExample {...shared} />
          </Example>
          <Example
            title="Controlled popover"
            description="Open the picker from your own button."
            code={`const [open, setOpen] = useState(false);

<NepaliDatePicker open={open} onOpenChange={setOpen} />
<button onClick={() => setOpen(true)}>Schedule a visit</button>`}
          >
            <OpenExample {...shared} />
          </Example>
          <Example
            title="Headless"
            description="Drop every built-in style and keep the behavior."
            code={`<NepaliDatePicker
  unstyled
  classNames={{
    trigger: "ticket-trigger",
    popover: "ticket-popover",
    day: "ticket-day",
    selected: "ticket-selected",
  }}
  renderHeader={(controls) => <MyHeader {...controls} />}
/>`}
          >
            <HeadlessExample />
          </Example>
        </div>
      </section>

      <section className="panel" id="range">
        <SectionTitle title="Pick a range">
          Hover to preview, or use a preset. Presets that break your rules are disabled.
        </SectionTitle>
        <div className="example-grid">
          <Example
            title="DateRangePicker"
            description="Between 2 and 45 days, counted inclusively."
            code={`<DateRangePicker
  value={range}
  onChange={(range, { days }) => setRange(range)}
  showCalendarSwitcher
  minRangeLength={2}
  maxRangeLength={45}
/>`}
          >
            <div className="stack">
              <DateRangePicker
                {...shared}
                value={range}
                showCalendarSwitcher
                minRangeLength={2}
                maxRangeLength={45}
                onChange={(next, context) => {
                  setRange(next);
                  setDays(context.days);
                }}
              />
              <output>
                <small>Length</small>
                <strong>{days === null ? "Choose both ends" : `${days} days`}</strong>
              </output>
            </div>
          </Example>
          <Example
            title="Nights instead of days"
            description="Exclusive counting, with your own preset names."
            code={`<DateRangePicker
  exclusive
  presets={["last7", "last30", "custom"]}
  presetLabels={{
    last7: "Past week",
    last30: "Past month",
    custom: "Start over",
  }}
  onChange={(range, { days }) => setNights(days)}
/>`}
          >
            <div className="stack">
              <DateRangePicker
                {...shared}
                exclusive
                ariaLabel="Choose nights"
                presets={["last7", "last30", "custom"]}
                presetLabels={{ last7: "Past week", last30: "Past month", custom: "Start over" }}
                onChange={(_, context) => setNights(context.days)}
              />
              <output>
                <small>Nights</small>
                <strong>{nights ?? "Choose both ends"}</strong>
              </output>
            </div>
          </Example>
        </div>
      </section>

      <section className="panel" id="forms">
        <SectionTitle title="Works in a plain form">
          Labels, required validation, submit and reset behave like native fields.
        </SectionTitle>
        <FormExample {...shared} />
      </section>

      <section className="panel" id="states">
        <SectionTitle title="States and limits">
          Every state keeps its meaning without relying on color alone.
        </SectionTitle>
        <div className="state-grid">
          <div>
            <small>Disabled</small>
            <NepaliDatePicker {...shared} defaultValue={DEFAULT_DATE} disabled />
          </div>
          <div>
            <small>Read only</small>
            <NepaliDatePicker {...shared} defaultValue={DEFAULT_DATE} readOnly />
          </div>
          <div>
            <small>Loading</small>
            <NepaliDatePicker {...shared} loading />
          </div>
          <div>
            <small>Error</small>
            <NepaliDatePicker
              {...shared}
              error={locale === "ne" ? "डेलिभरी मिति छान्नुहोस्" : "Choose a delivery date"}
            />
          </div>
          <div>
            <small>Min / max bounds</small>
            <NepaliDatePicker
              {...shared}
              defaultValue={DEFAULT_DATE}
              minDate={DEFAULT_DATE}
              maxDate={fromBs({ year: 2083, month: 9, day: 15 })}
            />
          </div>
          <div>
            <small>Custom disabled predicate</small>
            <NepaliDatePicker
              {...shared}
              defaultValue={DEFAULT_DATE}
              isDateDisabled={(date) => date.bs.day % 2 === 1}
            />
          </div>
        </div>
      </section>

      <section className="panel" id="theming">
        <SectionTitle title="Make it yours">
          Set CSS variables on the component or anywhere above it.
        </SectionTitle>
        <ThemingExample {...shared} />
      </section>

      <section className="panel" id="calendar">
        <SectionTitle title="Calendars without inputs">
          Place the grid directly in a page, sidebar or dashboard.
        </SectionTitle>
        <div className="example-grid">
          <Example
            title="NepaliCalendar"
            description="A standalone BS month that follows its value."
            code={`<NepaliCalendar value={date} onSelect={setDate} />`}
          >
            <div className="calendar-surface">
              <NepaliCalendar {...shared} value={selected} onSelect={onSelectedChange} />
            </div>
          </Example>
          <Example
            title="Calendar · custom renderers"
            description="Replace the header, days or footer and keep the keyboard support."
            code={`<Calendar
  calendar="BS"
  weekStartsOn={1}
  renderHeader={(controls) => <MyHeader {...controls} />}
  renderDay={(day, state) => <MyDay day={day} {...state} />}
  renderFooter={({ onToday }) => <MyFooter onToday={onToday} />}
/>`}
          >
            <div className="calendar-surface">
              <CustomCalendarExample
                selected={selected}
                onSelect={onSelectedChange}
                theme={theme}
              />
            </div>
          </Example>
        </div>
      </section>

      <section className="panel" id="hooks">
        <SectionTitle title="Hooks for your own UI">
          Use the state and conversion logic without any of the components.
        </SectionTitle>
        <HooksExample selected={selected} locale={locale} />
      </section>
    </>
  );
}
