import { act, fireEvent, render, renderHook, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  DateInput,
  DateRangePicker,
  useCalendar,
  useDateConversion,
  useDateFormatter,
  useDateRange,
  useNepaliDate,
  type DateChangeContext,
  type DateRangeChangeContext,
  type SelectedDate,
} from "../src";
import { fromAd, fromBs } from "../src/adapters";

describe("date range picker", () => {
  it("selects two endpoints, previews hover, and reports the inclusive length", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DateRangePicker
        defaultValue={{ start: fromBs({ year: 2083, month: 9, day: 2 }), end: null }}
        onChange={onChange}
        presets={false}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Select a date range" }));
    const grid = screen.getByRole("grid");
    await user.hover(within(grid).getByRole("button", { name: /\b5 Poush 2083/ }));
    expect(within(grid).getByRole("button", { name: /\b4 Poush 2083/ })).toHaveClass(
      "axnd-rangePreview",
    );
    await user.click(within(grid).getByRole("button", { name: /\b5 Poush 2083/ }));
    const [range, context] = onChange.mock.calls.at(-1) as unknown as [
      { start: ReturnType<typeof fromBs>; end: ReturnType<typeof fromBs> },
      { days: number },
    ];
    expect(range.start.bs.day).toBe(2);
    expect(range.end.bs.day).toBe(5);
    expect(context.days).toBe(4);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("supports preset ranges, exclusive lengths and length validation", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <DateRangePicker
        defaultValue={{ start: fromBs({ year: 2083, month: 9, day: 2 }), end: null }}
        onChange={onChange}
        exclusive
        minRangeLength={5}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Select a date range" }));
    await user.click(
      within(screen.getByRole("grid")).getByRole("button", { name: /\b5 Poush 2083/ }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Range length must be at least 5 days");
    await user.click(screen.getByRole("button", { name: "Last 7 days" }));
    const calls = onChange.mock.calls as unknown as Array<[unknown, DateRangeChangeContext]>;
    expect(calls.at(-1)?.[1].days).toBe(6);
  });
});

describe("date input", () => {
  it("parses text, exposes native form state, rejects invalid dates and accepts Nepali numerals", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onValidityChange = vi.fn();
    render(
      <DateInput
        calendar="BS"
        name="invoiceDate"
        required
        onChange={onChange}
        onValidityChange={onValidityChange}
      />,
    );
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("name", "invoiceDate");
    expect(input).toBeRequired();
    await user.type(input, "२०८३-०९-०२");
    const calls = onChange.mock.calls as unknown as Array<
      [SelectedDate | null, DateChangeContext | null]
    >;
    expect(calls.at(-1)?.[0]?.bs).toEqual({ year: 2083, month: 9, day: 2 });
    fireEvent.change(input, { target: { value: "2083-10-30" } });
    expect(screen.getByRole("alert")).toHaveTextContent("29 days");
    expect(onValidityChange).toHaveBeenLastCalledWith(false, expect.stringContaining("29 days"));
  });
});

describe("hooks", () => {
  it("keeps immutable dates, converts explicit values, formats memoized output and manages views", () => {
    const nepali = renderHook(() => useNepaliDate("2083-09-02"));
    expect(nepali.result.current[0]?.toAD()).toEqual({ year: 2026, month: 12, day: 17 });
    act(() => nepali.result.current[1]({ year: 2083, month: 9, day: 3 }));
    expect(nepali.result.current[0]?.bs.day).toBe(3);

    const converted = renderHook(() => useDateConversion("2083-09-02", "BS"));
    expect(converted.result.current?.ad).toEqual({ year: 2026, month: 12, day: 17 });
    const formatted = renderHook(() =>
      useDateFormatter(fromAd({ year: 2026, month: 12, day: 17 }), "AD", "DD MMMM YYYY"),
    );
    expect(formatted.result.current).toBe("17 December 2026");
    const calendar = renderHook(() => useCalendar("BS", { year: 2090, month: 12 }));
    act(() => calendar.result.current.nextMonth());
    expect(calendar.result.current.view).toEqual({ year: 2090, month: 12 });
    const range = renderHook(() =>
      useDateRange({ start: fromAd({ year: 2026, month: 12, day: 17 }), end: null }),
    );
    act(() => range.result.current[2]());
    expect(range.result.current[0]).toEqual({ start: null, end: null });
  });
});
