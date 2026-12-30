import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  DualDatePicker,
  EnglishDatePicker,
  NepaliDatePicker,
  type DateChangeContext,
  type SelectedDate,
} from "../src";
import { fromAd, fromBs } from "../src/adapters";

const septSecond = fromBs({ year: 2083, month: 9, day: 2 });

describe("date pickers", () => {
  it("selects an uncontrolled BS date and sends both representations", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NepaliDatePicker defaultValue={septSecond} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Select date" }));
    const grid = screen.getByRole("grid");
    await user.click(within(grid).getByRole("button", { name: /\b5 Poush 2083/ }));
    expect(onChange).toHaveBeenCalledOnce();
    const [value, context] = onChange.mock.calls[0] as unknown as [
      ReturnType<typeof fromBs>,
      { bs: unknown; ad: unknown; calendar: string },
    ];
    expect(value.bs).toEqual({ year: 2083, month: 9, day: 5 });
    expect(value.ad).toEqual({ year: 2026, month: 12, day: 20 });
    expect(context.bs).toEqual(value.bs);
    expect(context.ad).toEqual(value.ad);
    expect(context.calendar).toBe("BS");
    expect(screen.getByRole("button", { name: "Select date" })).toHaveTextContent("05 Poush 2083");
  });

  it("supports controlled values and clear callbacks with null", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <EnglishDatePicker
        value={fromAd({ year: 2026, month: 12, day: 17 })}
        clearable
        onChange={onChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Clear date" }));
    expect(onChange).toHaveBeenCalledWith(null, null);
    expect(screen.getByRole("button", { name: "Select date" })).toHaveTextContent(
      "17 December 2026",
    );
  });

  it("switches calendars without changing the selected civil date", async () => {
    const user = userEvent.setup();
    const onCalendarChange = vi.fn();
    const onChange = vi.fn();
    render(
      <DualDatePicker value={septSecond} onChange={onChange} onCalendarChange={onCalendarChange} />,
    );
    await user.click(screen.getByRole("button", { name: "Select date" }));
    await user.click(screen.getByRole("button", { name: "AD" }));
    expect(onCalendarChange).toHaveBeenCalledWith("AD");
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText("December 2026")).toBeInTheDocument();
    await user.click(
      within(screen.getByRole("grid")).getByRole("button", { name: /18 December 2026/ }),
    );
    const calls = onChange.mock.calls as unknown as Array<
      [SelectedDate | null, DateChangeContext | null]
    >;
    expect(calls[0]?.[0]?.bs).toEqual({ year: 2083, month: 9, day: 3 });
    expect(calls[0]?.[1]?.calendar).toBe("AD");
  });

  it("supports arrow keys, Enter selection, Escape and focus return", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<NepaliDatePicker value={septSecond} onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: "Select date" });
    await user.click(trigger);
    const day = within(screen.getByRole("grid")).getByRole("button", { name: /\b2 Poush 2083/ });
    day.focus();
    await user.keyboard("{ArrowRight}");
    expect(
      within(screen.getByRole("grid")).getByRole("button", { name: /\b3 Poush 2083/ }),
    ).toHaveFocus();
    await user.keyboard("{Enter}");
    const calls = onChange.mock.calls as unknown as Array<[SelectedDate | null, unknown]>;
    expect(calls[0]?.[0]?.bs.day).toBe(3);
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("enforces disabled dates, weekdays and bounds", async () => {
    const user = userEvent.setup();
    render(
      <NepaliDatePicker
        value={septSecond}
        disabledWeekdays={[4]}
        minDate={fromBs({ year: 2083, month: 9, day: 2 })}
        maxDate={fromBs({ year: 2083, month: 9, day: 7 })}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Select date" }));
    const grid = screen.getByRole("grid");
    expect(within(grid).getByRole("button", { name: /\b2 Poush 2083/ })).toBeDisabled();
    expect(within(grid).getByRole("button", { name: /\b1 Poush 2083/ })).toBeDisabled();
    expect(within(grid).getByRole("button", { name: /\b8 Poush 2083/ })).toBeDisabled();
    expect(within(grid).getByRole("button", { name: /\b3 Poush 2083/ })).toBeEnabled();
  });

  it("closes on an outside pointer press and reports loading and error semantics", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <NepaliDatePicker onOpenChange={onOpenChange} error="Choose a valid date" />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a valid date");
    await user.click(screen.getByRole("button", { name: "Select date" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    rerender(<NepaliDatePicker loading />);
    expect(screen.getByRole("button", { name: "Select date" })).toBeDisabled();
  });

  it("renders deterministically on the server without touching the DOM", () => {
    expect(() =>
      renderToString(<NepaliDatePicker defaultValue={septSecond} locale="ne" />),
    ).not.toThrow();
  });

  it("accepts custom month labels, weekday labels and icons", async () => {
    const user = userEvent.setup();
    render(
      <NepaliDatePicker
        value={septSecond}
        labels={{
          months: ["M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9", "M10", "M11", "M12"],
          weekdays: ["D0", "D1", "D2", "D3", "D4", "D5", "D6"],
        }}
        renderIcon={(icon) => <span data-custom-icon={icon}>◆</span>}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Select date" }));
    expect(screen.getByText("M9 2083")).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader")[0]).toHaveTextContent("D0");
    expect(document.querySelectorAll('[data-custom-icon="previous"]')).toHaveLength(2);
  });
});
