import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { currentDate, dayKey } from "../adapters";
import type { SelectedDate } from "../types";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function subscribeToDay(notify: () => void): () => void {
  const timer = setInterval(notify, 60_000);
  document.addEventListener("visibilitychange", notify);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", notify);
  };
}

/**
 * Today in the given zone. It is null on the server and while hydrating, so prerendered markup
 * never disagrees with the browser, and it rolls over at midnight.
 */
export function useToday(timeZone: string): SelectedDate | null {
  const key = useSyncExternalStore(
    subscribeToDay,
    () => dayKey(currentDate(timeZone)),
    () => "",
  );
  // `key` changes exactly when the civil day does.
  return useMemo(() => (key ? currentDate(timeZone) : null), [key, timeZone]);
}

/** Runs the callback when the form that owns the element is reset. */
export function useFormReset(
  elementRef: RefObject<HTMLButtonElement | HTMLInputElement | null>,
  onReset: () => void,
): void {
  const latest = useRef(onReset);
  useEffect(() => {
    latest.current = onReset;
  });
  useEffect(() => {
    const form = elementRef.current?.form;
    if (!form) return;
    const handleReset = () => latest.current();
    form.addEventListener("reset", handleReset);
    return () => form.removeEventListener("reset", handleReset);
  }, [elementRef]);
}

const GAP = 8;
export const SHEET_QUERY = "(max-width: 560px)";

/**
 * Promotes the popover to the browser's top layer, where no ancestor can clip or cover it, and
 * keeps it next to its anchor. On narrow screens the stylesheet turns it into a bottom sheet.
 */
export function usePopoverPosition(
  active: boolean,
  anchorRef: RefObject<HTMLElement | null>,
  popoverRef: RefObject<HTMLElement | null>,
): void {
  useIsomorphicLayoutEffect(() => {
    const popover = popoverRef.current;
    const anchor = anchorRef.current;
    if (!active || !popover || !anchor) return;

    const supportsTopLayer = typeof popover.showPopover === "function";
    if (supportsTopLayer) {
      popover.setAttribute("popover", "manual");
      popover.showPopover();
    }

    const place = () => {
      const { style } = popover;
      if (window.matchMedia?.(SHEET_QUERY).matches) {
        style.top = style.left = style.maxHeight = "";
        return;
      }
      const rect = anchor.getBoundingClientRect();
      const viewportWidth = document.documentElement.clientWidth;
      const height = popover.scrollHeight + (popover.offsetHeight - popover.clientHeight);
      const viewportHeight = window.innerHeight;
      const below = viewportHeight - rect.bottom - GAP * 2;
      const above = rect.top - GAP * 2;
      const opensBelow = height <= below || below >= above;
      const top = opensBelow ? rect.bottom + GAP : rect.top - GAP - height;
      // When neither side has room, stay fully visible and cover the anchor instead of clipping.
      const lowest = viewportHeight - height - GAP;
      const rightmost = viewportWidth - popover.offsetWidth - GAP;
      style.maxHeight = `${viewportHeight - GAP * 2}px`;
      style.top = `${Math.max(Math.min(top, lowest), GAP)}px`;
      style.left = `${Math.max(Math.min(rect.left, rightmost), GAP)}px`;
      popover.dataset.side = opensBelow ? "bottom" : "top";
    };
    const handleScroll = (event: Event) => {
      if (!(event.target instanceof Node && popover.contains(event.target))) place();
    };

    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", handleScroll, true);
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(place) : null;
    observer?.observe(popover);
    observer?.observe(anchor);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", handleScroll, true);
      observer?.disconnect();
      if (supportsTopLayer && popover.isConnected) popover.hidePopover();
    };
  }, [active, anchorRef, popoverRef]);
}
