import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { setDefaultLocale } from "@axcore/nepali-date";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Calendar,
  DateInput,
  DateRangePicker,
  DualDatePicker,
  EnglishDatePicker,
  NepaliCalendar,
  NepaliDatePicker,
  fromAd,
  fromBs,
  type DateRange,
  type SelectedDate,
} from "../src";

const bs = (year: number, month: number, day: number) => fromBs({ year, month, day });
const poush2 = bs(2083, 9, 2);
const day = (name: RegExp) => within(screen.getByRole("grid")).getByRole("button", { name });
const trigger = () => screen.getByRole("button", { name: "Select date" });

function setToday(iso: string) {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(iso) });
}
afterEach(() => void vi.useRealTimers());

describe("calendar view", () => {
  it("opens a standalone calendar on the selected month and follows outside changes", () => {
    const { rerender } = render(<NepaliCalendar value={poush2} />);
    expect(screen.getByText("Poush 2083")).toBeInTheDocument();
    rerender(<NepaliCalendar value={bs(2080, 1, 5)} />);
    expect(screen.getByText("Baishakh 2080")).toBeInTheDocument();
  });

  it("shows the current value when a controlled picker is reopened", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<NepaliDatePicker value={poush2} />);
    rerender(<NepaliDatePicker value={bs(2070, 3, 4)} />);
    await user.click(trigger());
    expect(screen.getByText("Ashadh 2070")).toBeInTheDocument();
  });

  it("keeps custom headers inside the supported range across year ends", async () => {
    const user = userEvent.setup();
    render(
      <NepaliDatePicker
        value={bs(2089, 12, 1)}
        renderHeader={({ view, onNextMonth, onNextYear }) => (
          <>
            <output>{`${view.year}/${view.month}`}</output>
            <button onClick={onNextMonth}>month</button>
            <button onClick={onNextYear}>year</button>
          </>
        )}
      />,
    );
    await user.click(trigger());
    await user.click(screen.getByText("month"));
    expect(screen.getByRole("status")).toHaveTextContent("2090/1");
    await user.click(screen.getByText("year"));
    await user.click(screen.getByText("month"));
    expect(screen.getByRole("status")).toHaveTextContent("2090/12");
  });

  it("starts at the nearest allowed month and stops navigation at min and max", async () => {
    const user = userEvent.setup();
    render(<NepaliDatePicker minDate={bs(2070, 5, 10)} maxDate={bs(2070, 6, 10)} />);
    await user.click(trigger());
    expect(screen.getByText("Ashwin 2070")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText("Bhadra 2070")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
  });

  it("jumps by month and year, and Escape leaves the list before closing the popover", async () => {
    const user = userEvent.setup();
    render(<NepaliDatePicker value={poush2} />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "Poush 2083, choose month" }));
    expect(screen.getByRole("button", { name: "Poush" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "2083, choose year" }));
    await user.click(screen.getByRole("button", { name: "Next years" }));
    expect(screen.getByRole("button", { name: "2091" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Previous years" }));
    await user.click(screen.getByRole("button", { name: "Previous years" }));
    await user.click(screen.getByRole("button", { name: "2064" }));
    await user.click(screen.getByRole("button", { name: "Kartik" }));
    expect(screen.getByText("Kartik 2064")).toBeInTheDocument();
    expect(day(/\b1 Kartik 2064/)).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Kartik 2064, choose month" }));
    await user.keyboard("{Escape}");
    expect(screen.getByRole("grid")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it("applies the documented state class names and styles", () => {
    render(
      <NepaliCalendar
        unstyled
        value={poush2}
        classNames={{ day: "d", selected: "chosen" }}
        styles={{ selected: { color: "red" } }}
      />,
    );
    expect(day(/\b2 Poush/)).toHaveClass("d", "chosen");
    expect(day(/\b2 Poush/).style.color).toBe("red");
    expect(day(/\b3 Poush/)).not.toHaveClass("chosen");
  });

  it("can show the matching day of the other calendar", () => {
    render(<NepaliCalendar value={poush2} showSecondaryDate />);
    expect(day(/\b2 Poush/)).toHaveTextContent("217");
    expect(day(/\b2 Poush/)).toHaveAccessibleName("Thursday, 2 Poush 2083, 17 December 2026");
  });
});

describe("Nepali locale", () => {
  it("follows the default locale unless a component sets its own", () => {
    setDefaultLocale("ne");
    try {
      render(<NepaliDatePicker value={poush2} />);
      expect(screen.getByRole("button", { name: "मिति छान्नुहोस्" })).toHaveTextContent("०२ पुस २०८३");
      render(<NepaliDatePicker value={poush2} locale="en" />);
      expect(trigger()).toHaveTextContent("02 Poush 2083");
    } finally {
      setDefaultLocale("en");
    }
  });

  it("names AD months and weekdays in Nepali and reads them back", () => {
    render(<Calendar calendar="AD" locale="ne" value={poush2} />);
    expect(screen.getByText("डिसेम्बर २०२६")).toBeInTheDocument();
    expect(day(/१७ डिसेम्बर/)).toHaveAccessibleName("बिहिबार, १७ डिसेम्बर २०२६");
    const onChange = vi.fn();
    render(<DateInput calendar="AD" locale="ne" format="D MMMM YYYY" onChange={onChange} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "१७ डिसेम्बर २०२६" } });
    expect(onChange.mock.calls[0]?.[0]).toMatchObject({ bs: poush2.bs });
  });
});

describe("keyboard", () => {
  it("focuses the selected day on open and has a single tab stop", async () => {
    const user = userEvent.setup();
    render(<NepaliDatePicker value={poush2} />);
    trigger().focus();
    await user.keyboard("{ArrowDown}");
    expect(day(/\b2 Poush 2083/)).toHaveFocus();
    expect(screen.getByRole("grid").querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  });

  it("crosses weeks, months and years and skips disabled days", async () => {
    const user = userEvent.setup();
    render(<NepaliDatePicker value={poush2} disabledDates={[bs(2083, 9, 1)]} />);
    await user.click(trigger());
    await user.keyboard("{ArrowLeft}");
    expect(day(/29 Mangsir 2083/)).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(day(/\b2 Poush 2083/)).toHaveFocus();
    await user.keyboard("{PageUp}");
    expect(day(/\b2 Mangsir 2083/)).toHaveFocus();
    await user.keyboard("{Shift>}{PageUp}{/Shift}");
    expect(day(/\b2 Mangsir 2082/)).toHaveFocus();
    await user.keyboard("{End}");
    expect(document.activeElement).toHaveAccessibleName(/Saturday/);
    await user.keyboard("{Home}");
    expect(document.activeElement).toHaveAccessibleName(/Sunday/);
  });

  it("stays put at the end of the supported calendar", async () => {
    const user = userEvent.setup();
    render(<NepaliDatePicker value={bs(2090, 12, 30)} />);
    await user.click(trigger());
    await user.keyboard("{ArrowRight}{ArrowDown}{PageDown}{End}");
    expect(day(/30 Chaitra 2090/)).toHaveFocus();
  });

  it("closes and reports blur when focus moves on", async () => {
    const user = userEvent.setup();
    const onBlur = vi.fn();
    render(
      <>
        <NepaliDatePicker value={poush2} onBlur={onBlur} />
        <input aria-label="after" />
      </>,
    );
    await user.click(trigger());
    expect(onBlur).not.toHaveBeenCalled();
    act(() => screen.getByLabelText("after").focus());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onBlur).toHaveBeenCalledOnce();
  });
});

describe("today", () => {
  it("never invents a today after the supported calendar ends", async () => {
    setToday("2034-06-01T06:00:00Z");
    render(<Calendar calendar="BS" onSelect={vi.fn()} />);
    expect(document.querySelector('[aria-current="date"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Today" })).toBeDisabled();
  });

  it("handles AD presets whose period ends beyond the calendar", () => {
    setToday("2034-02-10T06:00:00Z");
    const onChange = vi.fn();
    render(<DateRangePicker defaultCalendar="AD" defaultOpen onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "This year" }));
    const range = onChange.mock.calls[0]?.[0] as DateRange;
    expect(range.start?.ad).toEqual({ year: 2034, month: 1, day: 1 });
    expect(range.end?.ad).toEqual({ year: 2034, month: 4, day: 13 });
  });

  it("hydrates markup that was prerendered on an earlier day", async () => {
    setToday("2026-11-01T06:00:00Z");
    const container = document.createElement("div");
    container.innerHTML = renderToString(<NepaliCalendar />);
    setToday("2026-12-24T06:00:00Z");
    const onRecoverableError = vi.fn();
    await act(async () => {
      const root = hydrateRoot(container, <NepaliCalendar />, { onRecoverableError });
      await Promise.resolve();
      return () => root.unmount();
    });
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(container.querySelector('[aria-current="date"]')).toHaveAccessibleName(/\b9 Poush 2083/);
  });
});

describe("range", () => {
  it("disables presets that break the picker's own rules", () => {
    setToday("2026-12-24T06:00:00Z");
    render(
      <DateRangePicker
        defaultOpen
        minDate={fromAd({ year: 2026, month: 12, day: 10 })}
        minRangeLength={2}
        presetLabels={{ last7: "Past week" }}
      />,
    );
    const presets = document.querySelector<HTMLElement>(".axnd-presets")!;
    expect(within(presets).getByRole("button", { name: "Today" })).toBeDisabled();
    expect(within(presets).getByRole("button", { name: "Last 30 days" })).toBeDisabled();
    expect(within(presets).getByRole("button", { name: "Past week" })).toBeEnabled();
  });

  it("marks an open range in the trigger", () => {
    render(<DateRangePicker value={{ start: poush2, end: null }} />);
    expect(screen.getByRole("button", { name: "Select a date range" })).toHaveTextContent(
      "02 Poush 2083 – …",
    );
  });
});

function Controlled({ format }: { format?: string }) {
  const [value, setValue] = useState<SelectedDate | null>(poush2);
  return (
    <>
      <DateInput calendar="BS" value={value} onChange={setValue} {...(format ? { format } : {})} />
      <output>{value ? `${value.bs.month}/${value.bs.day}` : "none"}</output>
    </>
  );
}

describe("date input", () => {
  it("never rewrites text while the user types, then tidies it on blur", async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    const input = screen.getByRole("textbox");
    await user.clear(input);
    await user.type(input, "2083-9-15");
    expect(input).toHaveValue("2083-9-15");
    expect(screen.getByRole("status")).toHaveTextContent("9/15");
    await user.tab();
    expect(input).toHaveValue("2083-09-15");
  });

  it("reads back its own display format and compact digits", () => {
    const { unmount } = render(<Controlled format="DD MMMM YYYY" />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "5 magh 2082" } });
    expect(screen.getByRole("status")).toHaveTextContent("10/5");
    unmount();
    render(<Controlled />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "20820107" } });
    expect(screen.getByRole("status")).toHaveTextContent("1/7");
  });

  it("waits for blur before flagging unfinished text", async () => {
    const user = userEvent.setup();
    render(<DateInput calendar="BS" />);
    await user.type(screen.getByRole("textbox"), "2083-");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await user.tab();
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a date as YYYY-MM-DD");
  });
});

function Stay({ end }: { end: SelectedDate | null }) {
  return (
    <form data-testid="form">
      <DateRangePicker name="stay" required value={{ start: poush2, end }} />
    </form>
  );
}

describe("forms", () => {
  it("uses the page's own label and lets it toggle the popover", async () => {
    const user = userEvent.setup();
    render(
      <>
        <label htmlFor="delivery">Delivery date</label>
        <NepaliDatePicker id="delivery" value={poush2} />
      </>,
    );
    const button = screen.getByRole("button", { name: "Delivery date" });
    expect(button).toHaveAccessibleDescription("02 Poush 2083");
    await user.click(screen.getByText("Delivery date"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(screen.getByText("Delivery date"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("forwards refs, validates required values and resets", async () => {
    const user = userEvent.setup();
    const ref = createRef<HTMLButtonElement>();
    render(
      <form data-testid="form">
        <DualDatePicker ref={ref} name="date" required defaultValue={poush2} />
      </form>,
    );
    const form = screen.getByTestId<HTMLFormElement>("form");
    expect(ref.current).toBe(trigger());
    expect(new FormData(form).get("date")).toBe("2083-09-02");
    await user.click(screen.getByRole("button", { name: "Clear date" }));
    expect(form.checkValidity()).toBe(false);
    act(() => form.reset());
    expect(trigger()).toHaveTextContent("02 Poush 2083");
    expect(form.checkValidity()).toBe(true);
  });

  it("does not accept half a range as a required value", () => {
    const { rerender } = render(<Stay end={null} />);
    const element = screen.getByTestId<HTMLFormElement>("form");
    expect(element.checkValidity()).toBe(false);
    rerender(<Stay end={bs(2083, 9, 5)} />);
    expect(element.checkValidity()).toBe(true);
    expect(new FormData(element).get("stay")).toBe("2083-09-02,2083-09-05");
  });

  it("does not submit a disabled picker and supports controlled open state", () => {
    const onOpenChange = vi.fn();
    render(
      <form data-testid="form">
        <EnglishDatePicker name="off" disabled defaultValue={poush2} />
        <DateRangePicker open onOpenChange={onOpenChange} />
      </form>,
    );
    expect(new FormData(screen.getByTestId<HTMLFormElement>("form")).has("off")).toBe(false);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
