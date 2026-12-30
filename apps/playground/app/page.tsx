"use client";

import { useState } from "react";
import { formatAd, formatBs } from "@axcore/nepali-date";
import {
  NepaliCalendar,
  fromBs,
  type LocaleCode,
  type PickerTheme,
  type SelectedDate,
} from "@axcore/nepali-date-react";
import "@axcore/nepali-date-react/styles.css";
import { CoreLab } from "./core-lab";
import { CopyButton } from "./example";
import { ComponentShowcase } from "./showcase";

const initial = fromBs({ year: 2083, month: 9, day: 2 });
const INSTALL = "pnpm add @axcore/nepali-date @axcore/nepali-date-react";

export default function Playground() {
  const [selected, setSelected] = useState<SelectedDate>(initial);
  const [locale, setLocale] = useState<LocaleCode>("ne");
  const [theme, setTheme] = useState<PickerTheme>("light");

  return (
    <main
      id="top"
      data-preview-theme={theme}
      ref={(element) => {
        if (element) element.dataset.ready = "true";
      }}
    >
      <header className="masthead">
        <a className="brand" href="#top" aria-label="AXCore Nepali Date home">
          <span aria-hidden="true">अ</span>
          <b>nepali-date</b>
        </a>
        <nav aria-label="Page sections">
          <a href="#picker">Pickers</a>
          <a href="#range">Ranges</a>
          <a href="#forms">Forms</a>
          <a href="#theming">Theming</a>
          <a href="#calendar">Calendars</a>
          <a href="#hooks">Hooks</a>
          <a href="#converter">Core</a>
        </nav>
        <div className="preferences">
          <select
            aria-label="Locale"
            value={locale}
            onChange={(event) => setLocale(event.target.value as LocaleCode)}
          >
            <option value="ne">नेपाली</option>
            <option value="en">English</option>
          </select>
          <select
            aria-label="Theme"
            value={theme}
            onChange={(event) => setTheme(event.target.value as PickerTheme)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="auto">System</option>
          </select>
        </div>
      </header>

      <section className="hero">
        <div>
          <h1>
            Dates that feel <em>natural in Nepali.</em>
          </h1>
          <p className="lede">
            A Bikram Sambat engine and accessible React date pickers. Everything on this page is
            live and runs the package source.
          </p>
          <div className="install">
            <code>{INSTALL}</code>
            <CopyButton text={INSTALL} />
          </div>
          <a className="primary-button" href="#picker">
            See the components
          </a>
        </div>
        <div className="hero-calendar">
          <NepaliCalendar
            value={selected}
            onSelect={setSelected}
            locale={locale}
            theme={theme}
            showSecondaryDate
          />
          <div className="hero-reading" aria-live="polite">
            <strong lang={locale}>{formatBs(selected.bs, "dddd, D MMMM YYYY", { locale })}</strong>
            <span>{formatAd(selected.ad, "dddd, D MMMM YYYY")}</span>
          </div>
        </div>
      </section>

      <ComponentShowcase
        selected={selected}
        onSelectedChange={setSelected}
        locale={locale}
        theme={theme}
      />
      <CoreLab />

      <footer>
        <span>@axcore/nepali-date · @axcore/nepali-date-react</span>
        <span>BS 1975–2090. Years after 2083 are projections until officially published.</span>
      </footer>
    </main>
  );
}
